shader_type canvas_item;
render_mode unshaded;
// One room, painted twice. "change" goes from the first painting to the second (lamp lit, night, garden watered...),
// "fire" does the same only around fire_at. Flames, water and leaves move a little.
uniform sampler2D second : filter_linear;
uniform vec2 size = vec2(1920.0, 1080.0);
uniform float change = 0.0;
uniform float fire = 0.0;
uniform vec2 fire_at = vec2(-9999.0);
uniform vec4 flames[4];      // middle x, middle y, half width, half height
uniform vec4 water;          // the same for a pool or a stream
uniform float sway = 0.0;    // how far the leaves at the top move
uniform bool mirrored = false;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void fragment() {
	vec2 px = UV * size, move = vec2(0.0);
	float glow = 0.0;
	for (int i = 0; i < 4; i++) {
		if (flames[i].z <= 0.0) continue;
		vec2 q = (px - flames[i].xy) / flames[i].zw;
		float inside = smoothstep(1.0, 0.55, length(q));
		vec2 n = vec2(noise(vec2(q.x * 2.0 + float(i) * 7.0, q.y * 1.6 + TIME * 3.2)), noise(vec2(q.x * 2.4 + 9.0, q.y * 1.3 + TIME * 4.1 + float(i)))) - 0.5;
		move += n * flames[i].zw * vec2(0.30, 0.42) * inside * clamp(0.75 - q.y, 0.0, 1.3);
		glow += inside * 0.35 * (noise(vec2(TIME * 6.0, 3.0 + float(i) * 5.0)) - 0.3);
	}
	if (water.z > 0.0) {
		vec2 q = (px - water.xy) / water.zw;
		move += smoothstep(1.0, 0.7, length(q)) * vec2(sin(px.y * 0.16 + TIME * 1.7) * 3.0 + sin(px.y * 0.07 - TIME) * 2.0, sin(px.x * 0.03 + TIME * 1.3) * 1.2);
	}
	float leaves = sway * smoothstep(230.0, 0.0, px.y);
	move += leaves * vec2(sin(TIME * 0.9 + px.x * 0.006) + 0.5 * sin(TIME * 1.7 + px.x * 0.021), 0.5 * sin(TIME * 1.1 + px.x * 0.013));
	vec2 uv = clamp((px + move) / size, vec2(0.0), vec2(1.0));
	if (mirrored) { uv.x *= 2.0; if (uv.x > 1.0) uv.x = 2.0 - uv.x; }
	float w = mix(change, fire, smoothstep(420.0, 130.0, distance(px, fire_at)));
	vec3 c = mix(texture(TEXTURE, uv).rgb, texture(second, uv).rgb, clamp(w, 0.0, 1.0));
	COLOR = vec4(c * (1.0 + glow), 1.0);
}
