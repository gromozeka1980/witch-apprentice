shader_type canvas_item;
render_mode unshaded;
// The room is painted twice: cold morning (TEXTURE) and lit (lit_tex).
// Firelight and candlelight blend from one painting to the other, each on its own part of the wall.
uniform sampler2D lit_tex : filter_linear;
uniform float fire = 0.0;
uniform float lamp = 1.0;
uniform vec4 firebox = vec4(0.307, 0.578, 0.394, 0.697); // left, top, right, bottom of the stove opening

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void fragment() {
	vec2 q = (UV - firebox.xy) / (firebox.zw - firebox.xy);
	float inside = smoothstep(0.0, 0.08, q.x) * smoothstep(1.0, 0.92, q.x) * smoothstep(0.0, 0.10, q.y) * smoothstep(1.0, 0.75, q.y);
	vec2 wob = vec2(noise(vec2(q.x * 5.0, q.y * 4.0 + TIME * 3.2)) - 0.5, noise(vec2(q.x * 6.0 + 9.0, q.y * 3.0 + TIME * 4.1)) - 0.5);
	vec2 uv = UV + wob * vec2(0.016, 0.040) * inside * (1.15 - q.y);
	vec3 cold = texture(TEXTURE, UV).rgb;
	vec3 warm = texture(lit_tex, uv).rgb;
	float near_lamp = smoothstep(4.6, 0.6, distance(UV * vec2(16.0, 9.0), vec2(8.83, 2.1)));
	float w = lamp * near_lamp + fire * (1.0 - near_lamp);
	warm *= 1.0 + inside * 0.35 * (noise(vec2(TIME * 6.0, 3.0)) - 0.3);
	COLOR = vec4(mix(cold, warm, clamp(w, 0.0, 1.15)), 1.0);
}
