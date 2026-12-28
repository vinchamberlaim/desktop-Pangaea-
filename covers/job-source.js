/**
 * Where Cover Spotter gets its job list from.
 *
 * This file is the only place that needs to change to connect a job system.
 * Everything else works from the Job records returned here.
 *
 * TO CONNECT A JOB SYSTEM, either
 *   1. set JOB_FEED_URL below to an address that returns a JSON array of Job records, or
 *   2. write a class that extends JobSource, and return it from jobSource().
 *
 * If the feed is on a different host from this page, also add that host to
 * "connect-src" in the Content-Security-Policy at the top of index.html.
 */

/**
 * One job on the list.
 * @typedef  {Object} Job
 * @property {string|string[]} code  What is on the cover's barcode: the MOD ID, the EAN, or both.
 *                                   "MOD0000000001", "9780000000019", or a list of them.
 *                                   Required. Send EANs as strings, for the edition being made.
 * @property {string} [shortlist]    Name of the shortlist the job is on. Shown under the title.
 * @property {string} [title]        Book title, shown when a cover matches. Shows the code if left out.
 */

/** Address of the job feed. Leave empty to load the list from a link instead. */
const JOB_FEED_URL = '';

/** The contract. Extend it and implement load(); it cannot be used on its own. */
class JobSource {
  constructor() {
    if (new.target === JobSource) throw new TypeError('JobSource is abstract: extend it and implement load().');
  }

  /**
   * Fetches the current job list.
   * @returns {Promise<Job[]>} an empty array when there is nothing to load
   */
  async load() {
    throw new Error(this.constructor.name + ' must implement load().');
  }
}

/** Reads the list from a JSON address, for example an internal read-only endpoint. */
class FeedJobSource extends JobSource {
  /** @param {string} url */
  constructor(url) {
    super();
    this.url = url;
  }

  async load() {
    const response = await fetch(this.url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!response.ok) throw new Error('The job feed answered ' + response.status + '.');
    const jobs = checkJobs(await response.json());
    jobs.forEach((job, i) => {
      if (![].concat(job.code).every(isCode)) throw new Error('Job ' + (i + 1) + ' has a missing or invalid code.');
    });
    return jobs;
  }
}

/**
 * Reads the list from the page's own link: #list=<base64url of a JSON array of Job records>.
 * Older links, holding [title, modId, ean] rows, still work.
 * Browsers never send the part after # to the server, and it is removed once read.
 */
class LinkJobSource extends JobSource {
  async load() {
    const packed = (location.hash.match(/^#list=([\w-]+)/) || [])[1];
    if (!packed) return [];
    history.replaceState(null, '', location.pathname);
    const bytes = Uint8Array.from(atob(packed.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const jobs = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(jobs)) return checkJobs(jobs);
    return checkJobs(jobs.map(job => Array.isArray(job) ? { title: job[0], code: job.slice(1).filter(Boolean) } : job));
  }
}

/** True for a MOD ID, or an EAN-13 book number whose check digit is right. */
function isCode(code) {
  if (/^MOD\d{8,}$/.test(code)) return true;
  if (typeof code !== 'string' || !/^97[89]\d{10}$/.test(code)) return false;
  return [...code].reduce((sum, digit, i) => sum + digit * (i % 2 ? 3 : 1), 0) % 10 === 0;
}

/** Refuses anything that is not a list of jobs, so a bad list fails loudly. */
function checkJobs(jobs) {
  if (!Array.isArray(jobs)) throw new Error('The job list must be an array.');
  jobs.forEach((job, i) => {
    if (!job || !(job.title || [].concat(job.code || []).length)) throw new Error('Job ' + (i + 1) + ' has no code or title.');
  });
  return jobs;
}

/** Picks the source the page uses. */
function jobSource() {
  return JOB_FEED_URL ? new FeedJobSource(JOB_FEED_URL) : new LinkJobSource();
}
