shader_type canvas_item;
render_mode unshaded;
uniform sampler2D clouds : repeat_enable, filter_linear;
uniform vec4 tint : source_color = vec4(0.85, 0.88, 0.95, 0.35);
void fragment() {
	float a = texture(clouds, UV * vec2(1.6, 0.5) + vec2(TIME * 0.006, 0.0)).r * texture(clouds, UV * vec2(2.3, 0.8) - vec2(TIME * 0.009, 0.2)).r;
	COLOR = vec4(tint.rgb, tint.a * smoothstep(0.12, 0.6, a) * smoothstep(0.0, 0.45, UV.y) * smoothstep(1.0, 0.6, UV.y));
}
