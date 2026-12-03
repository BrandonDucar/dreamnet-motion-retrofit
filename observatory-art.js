// Source coordinates stay fixed at 960 x 540, independent of viewport/DPR.
export function createCoastalArtwork(image) {
  const width=960, height=540;
  function waterMask(ctx) {
    ctx.beginPath();
    const points=[[0,352],[412,352],[397,371],[350,393],[280,408],[236,414],
      [356,428],[509,437],[616,444],[733,459],[705,481],[621,493],
      [577,540],[160,540],[119,499],[22,481],[0,457]];
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.clip();
  }
  return {
    drawBase(ctx) { ctx.drawImage(image,0,0,width,height); },
    sceneLayers: {
      light(ctx,time) {
        const x=556,y=164,direction=Math.sin(time*.42+.6);
        const reach=direction*590,spread=8+Math.abs(direction)*34;
        const beam=ctx.createLinearGradient(x,y,x+reach,y);
        beam.addColorStop(0,'rgba(255,221,161,.24)');
        beam.addColorStop(.35,'rgba(255,216,151,.08)');
        beam.addColorStop(1,'rgba(255,216,151,0)');
        // Sky-only sweep; exclude the lighthouse masonry and workshop roof.
        ctx.save();
        const sky=new Path2D();sky.rect(0,0,960,276);sky.rect(512,204,91,102);
        ctx.clip(sky,'evenodd');ctx.globalCompositeOperation='screen';ctx.fillStyle=beam;
        ctx.filter='blur(3px)';
        ctx.beginPath();ctx.moveTo(x,y-2);ctx.lineTo(x+reach,y-spread-12);
        ctx.lineTo(x+reach,y+spread-12);ctx.lineTo(x,y+2);ctx.closePath();ctx.fill();
        ctx.restore();
        const bloom=ctx.createRadialGradient(x,y,1,x,y,23);
        bloom.addColorStop(0,`rgba(255,231,176,${.16+.09*Math.abs(direction)})`);
        bloom.addColorStop(1,'rgba(255,211,133,0)');
        ctx.fillStyle=bloom;ctx.fillRect(x-23,y-23,46,46);
      },
      water(ctx,time) {
        waterMask(ctx);
        const sy=image.naturalHeight/height;
        // Refract the real water texture; never translate the scene itself.
        for(let y=350;y<540;y+=2) {
          const depth=(y-350)/190,shift=Math.sin(y*.20-time*.9)*(.15+depth*1.35);
          ctx.drawImage(image,0,y*sy,image.naturalWidth,2.5*sy,shift,y,width,2.5);
        }
        for(let i=0;i<44;i++) {
          const y=441+(i*17%99),x=554+Math.sin(i*2.41+time*.38)*(12+(y-435)*.55);
          const size=2+(i*11%19);
          ctx.globalAlpha=.045+.035*(1+Math.sin(time*1.2+i));
          ctx.fillStyle=i%4?'#ffd49b':'#c6e5ef';ctx.fillRect(x-size,y,size*2,.65);
        }
      },
      workshop(ctx,time) {
        ctx.beginPath();ctx.moveTo(674,315);ctx.lineTo(696,304);ctx.lineTo(768,313);
        ctx.lineTo(853,321);ctx.lineTo(853,366);ctx.lineTo(674,366);ctx.closePath();ctx.clip();
        ctx.globalCompositeOperation='screen';
        const glow=ctx.createRadialGradient(751,340,2,751,340,96);
        glow.addColorStop(0,`rgba(255,193,100,${.065+.035*Math.sin(time*.75)})`);
        glow.addColorStop(1,'rgba(255,180,75,0)');ctx.fillStyle=glow;ctx.fillRect(674,303,180,64);
      }
    }
  };
}
