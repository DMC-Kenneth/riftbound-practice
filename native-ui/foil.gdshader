shader_type canvas_item;
uniform vec2 cursor = vec2(0.5);
uniform float shine = 0.0;
void fragment(){
 vec2 uv = UV;
 vec4 art = texture(TEXTURE,uv);
 vec2 px = TEXTURE_PIXEL_SIZE*1.5;
 float detail=length(art.rgb-texture(TEXTURE,uv+px).rgb);
 float lum=dot(art.rgb,vec3(.2126,.7152,.0722));
 float saturation=max(max(art.r,art.g),art.b)-min(min(art.r,art.g),art.b);
 float band=dot(uv-cursor,vec2(1.,.64));
 vec3 hue=.5+.5*cos(6.283*(band*1.2+vec3(.1,.4,.7)));
 float glint=exp(-band*band*38.);
 float edge=step(.455,max(abs(uv.x-.5),abs(uv.y-.5)));
 float strength=.1+.32*lum+.25*saturation+.7*detail+.3*edge;
 float mask=mix(1.,.30,step(.67,uv.y)*(1.-edge));
 vec3 foil=hue*glint*strength+vec3(.25)*exp(-38.*dot(uv-cursor,uv-cursor));
 COLOR=vec4(art.rgb+foil*mask*shine,art.a);
}
