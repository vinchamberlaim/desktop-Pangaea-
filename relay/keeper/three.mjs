// three.js as the keeper sees it: all of its sums, and a renderer that draws nothing
export * from 'three-real';import {Vector2,Matrix4,PerspectiveCamera} from 'three-real';
const sz=new Vector2(390,844),quiet=o=>new Proxy(o,{get:(t,k)=>k in t?t[k]:typeof k==='symbol'?undefined:()=>null});
export class WebGLRenderer{constructor(){this.domElement=document.createElement('canvas');this.domElement.width=390;this.domElement.height=844;this.shadowMap={};this.capabilities=quiet({maxTextureSize:4096,getMaxAnisotropy:()=>1,isWebGL2:true});this.info={render:{},memory:{},programs:[]};this.xr=quiet({getSession:()=>null,getCamera:()=>new PerspectiveCamera,addEventListener(){}});this.state=quiet({});this.properties=quiet({get:()=>({})});this.extensions=quiet({});}
 getContext(){return quiet({})}getSize(v){return v.copy(sz)}getDrawingBufferSize(v){return v.copy(sz)}getPixelRatio(){return 1}setAnimationLoop(f){globalThis.__loop=f}
 setPixelRatio(){}setSize(){}render(){}compile(){}compileAsync(){return Promise.resolve()}setRenderTarget(){}getRenderTarget(){return null}clear(){}dispose(){}copyTextureToTexture(){}initTexture(){}setClearColor(){}setViewport(){}setScissor(){}setScissorTest(){}readRenderTargetPixels(){}}
import {Texture} from 'three-real';
export class PMREMGenerator{fromScene(){return{texture:new Texture,dispose(){}}}fromEquirectangular(){return this.fromScene()}dispose(){}compileEquirectangularShader(){}}
