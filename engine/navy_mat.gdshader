shader_type spatial;
render_mode diffuse_burley;
uniform sampler2D map_texture : source_color, filter_linear_mipmap;
uniform vec4 sea : source_color = vec4(0.027, 0.063, 0.123, 1.0);
uniform vec4 land : source_color = vec4(0.175, 0.310, 0.480, 1.0);

void fragment() {
    vec3 original = texture(map_texture, UV).rgb;
    float value = dot(original, vec3(0.2126, 0.7152, 0.0722));
    // Bring the original topography and paper grain into midnight-blue tones.
    ALBEDO = mix(sea.rgb, land.rgb, smoothstep(0.025, 0.40, value));
    ROUGHNESS = 0.89;
    METALLIC = 0.015;
}
