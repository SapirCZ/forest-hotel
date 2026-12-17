// Capture short mono frames only. No output samples or recording storage.
class InputFrames extends AudioWorkletProcessor {
 constructor(){super();this.buffer=new Float32Array(2048);this.offset=0}
 process(inputs){
  const data=inputs[0]?.[0];
  if(!data)return true;
  let i=0;
  while(i<data.length){
   let n=Math.min(data.length-i,this.buffer.length-this.offset);
   this.buffer.set(data.subarray(i,i+n),this.offset);i+=n;this.offset+=n;
   if(this.offset===this.buffer.length){
    this.port.postMessage(this.buffer,[this.buffer.buffer]);
    this.buffer=new Float32Array(2048);this.offset=0
   }
  }
  return true
 }
}
registerProcessor('input-frames',InputFrames);
