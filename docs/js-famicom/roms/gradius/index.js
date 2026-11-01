//#region src/types/plugin.ts
var e = {
	A: 1,
	B: 2,
	SELECT: 4,
	START: 8,
	UP: 16,
	DOWN: 32,
	LEFT: 64,
	RIGHT: 128
}, t = 0;
function n(e, n) {
	return t++, function(r) {
		globalThis.famRomRegistry({
			type: r.name + "_" + t,
			name: e,
			color: n || {
				text: "#000000",
				side: "#4040ff",
				face: "#c0c0c0"
			},
			create: () => new r()
		});
	};
}
//#endregion
//#region roms/gradius/common.ts
var r = [];
function i(e, t) {
	let n = {};
	for (let r = 0; r < t.length; r++) n[t[r]] = e + r;
	return n;
}
function a(e, t) {
	let n = [];
	for (let r = 0; r < t.length; r++) n.push(e[t.charAt(r)] || 0);
	return n;
}
function o(e, t) {
	let n = 0, r = 0;
	for (; n < 64;) {
		let i = !1;
		for (let a of t) {
			if (r >= a.items.length) continue;
			a.width ||= Math.max(...a.items.map((e) => e.dx)) + 8, a.height ||= Math.max(...a.items.map((e) => e.dy)) + 16;
			let t = a.items[r], o = {
				index: n,
				tileIndex: t.tileIndex,
				x: a.x + (a.horizontalFlip ? a.width - t.dx - 8 : t.dx),
				y: a.y + (a.verticalFlip ? a.height - t.dy - 16 : t.dy),
				attributes: t.attributes ^ (a.horizontalFlip ? 64 : 0) ^ (a.verticalFlip ? 128 : 0)
			};
			if (i = !0, !(o.x <= 0 || o.x >= 256 || o.y < -16 || o.y >= 239) && (n++, e.setSpriteData(o), n >= 64)) break;
		}
		if (!i) break;
		r++;
	}
	for (; n < 64;) e.setSpriteData({
		index: n++,
		y: 239
	});
}
var s = [
	{
		tileIndex: 11,
		dx: 8,
		dy: 0,
		attributes: 33
	},
	{
		tileIndex: 9,
		dx: 0,
		dy: 0,
		attributes: 33
	},
	{
		tileIndex: 13,
		dx: 16,
		dy: 0,
		attributes: 33
	},
	{
		tileIndex: 223,
		dx: -4,
		dy: -8,
		attributes: 35
	}
], c = [
	{
		tileIndex: 5,
		dx: 8,
		dy: 4,
		attributes: 33
	},
	{
		tileIndex: 3,
		dx: 0,
		dy: 4,
		attributes: 33
	},
	{
		tileIndex: 7,
		dx: 16,
		dy: 4,
		attributes: 33
	},
	{
		tileIndex: 223,
		dx: -4,
		dy: -6,
		attributes: 35
	}
], l = [
	{
		tileIndex: 17,
		dx: 8,
		dy: -4,
		attributes: 33
	},
	{
		tileIndex: 15,
		dx: 0,
		dy: -4,
		attributes: 33
	},
	{
		tileIndex: 19,
		dx: 16,
		dy: -4,
		attributes: 33
	},
	{
		tileIndex: 223,
		dx: -4,
		dy: -8,
		attributes: 35
	}
], u = class e {
	progress;
	scroll;
	playerPos;
	chrRomIndex;
	blockFlags;
	bgText;
	score;
	laserDraw;
	updateDraw;
	frameChange;
	rank;
	constructor(t) {
		this.rank = 0, this.progress = 0, t instanceof e ? (this.laserDraw = t.laserDraw, this.playerPos = t.playerPos, this.score = t.score) : (this.laserDraw = [], this.playerPos = {
			x: 72,
			y: 96,
			miss: !1
		}, this.score = t), this.frameChange = [], this.scroll = !1, this.chrRomIndex = 0, this.blockFlags = [], this.bgText = [], this.updateDraw = [];
		for (let e = 0; e < 32; e++) this.blockFlags.push(Array(13).fill(0)), this.bgText.push(String.fromCharCode(...Array(13).fill(0))), this.bgText.push(String.fromCharCode(...Array(13).fill(0)));
	}
	step() {
		this.scroll = !this.scroll, this.scroll && this.progress++;
	}
	draw(e) {
		for (let t of this.updateDraw) e.getNameTable(t.x & 32 ? 1 : 0).write(t.y + 2 << 5 | t.x & 31, t.tile);
		this.updateDraw = [];
		let t = this.progress >> 8 & 1, n = this.progress & 255;
		r[this.chrRomIndex].set(0), e.setControllData({ nameTableIndex: t }), e.setScroll(n, 12), this.frameChange = [], this.laserDraw.forEach((r, i) => {
			this.drawLaser(e, i, r);
			let a = {
				line: r.y,
				nameIndex: t,
				x: n,
				y: 240 + i * 16 - (r.y + 5 & -8) + 12
			};
			a.y >= 240 && (a.y -= 240, a.nameIndex += 2), this.frameChange.push(a), (i >= this.laserDraw.length - 1 || r.y + 1 < this.laserDraw[i + 1].y) && this.frameChange.push({
				line: a.line + 1,
				nameIndex: t,
				x: n,
				y: 12
			});
		});
	}
	drawLaser(e, t, n) {
		let r = this.progress >> 3 & 63, i = this.progress + 255 + 8 >> 3 & 63, a = r, o = n.y - 4 + 1 >> 3, s = t * 64 + 32;
		for (; a !== i;) {
			let n = e.getNameTable(a & 32 ? 3 : 2);
			n.write(s + (a & 31), this.bgText[a].charCodeAt(o)), n.setColor(a & 31, t * 2, this.blockFlags[a >> 1][o >> 1] >> 4), a = a + 1 & 63;
		}
		for (let r of n.lines) {
			let n = r.sx + this.progress + 7 >> 3 & 63, i = r.ex + this.progress >> 3 & 63;
			for (a = n, (n === i || n === (i + 1 & 63) || n === (i + 2 & 63)) && (i = n + 1 & 63); a !== i;) {
				let n = e.getNameTable(a & 32 ? 3 : 2);
				n.write(s + (a & 31), 58), n.setColor(a & 31, t * 2, 2), a = a + 1 & 63;
			}
		}
	}
	addLaserDraw(e) {
		if (e.lines[0].ex <= e.lines[0].sx) return;
		let t = this.laserDraw.find((t) => t.y === e.y);
		if (t) {
			t.lines.push(...e.lines), t.lines.sort((e, t) => e.sx - t.sx);
			let n = [];
			for (let e of t.lines) if (n.length === 0) n.push(e);
			else {
				let t = n[n.length - 1];
				e.sx <= t.ex ? t.ex = Math.max(t.ex, e.ex) : n.push(e);
			}
			t.lines = n;
		} else this.laserDraw.push(e), this.laserDraw.sort((e, t) => e.y - t.y);
	}
	isBlock(e, t) {
		let n = Math.floor((e + this.progress) / 8) & 63, r = Math.floor((t - 9 + 4) / 8);
		return (this.blockFlags[n >> 1][r >> 1] & 1 << (n & 1 | (r & 1) << 1)) > 0;
	}
	getBlockChar(e, t) {
		let n = Math.floor((e + this.progress) / 8) & 63, r = Math.floor((t - 9 + 4) / 8);
		return this.bgText[n].charCodeAt(r);
	}
	updateBlock(e, t, n, r) {
		let i = Math.floor((e + this.progress) / 8) & 63, a = Math.floor((t - 9 + 4) / 8);
		this.bgText[i] = this.bgText[i].slice(0, a) + String.fromCharCode(n) + this.bgText[i].slice(a + 1), r ? this.blockFlags[i >> 1][a >> 1] |= 1 << (i & 1 | (a & 1) << 1) : this.blockFlags[i >> 1][a >> 1] &= ~(1 << (i & 1 | (a & 1) << 1)), this.updateDraw.push({
			x: i,
			y: a,
			tile: n
		});
	}
}, d = class {
	sprite;
	clock;
	constructor() {
		this.sprite = {
			x: 0,
			y: 0,
			horizontalFlip: !1,
			verticalFlip: !1,
			items: []
		}, this.clock = 0;
	}
	stepFrame(e, t, n) {
		this.clock++;
		let r = this.onStep(e, t, n);
		this.sprite.items = r.map((e, t) => r[(t + this.clock) % r.length]);
	}
}, ee = class extends d {
	cupsules = [];
	dropCount;
	constructor() {
		super(), this.dropCount = 0;
	}
	onStep(e, t, n) {
		let r = [];
		return this.cupsules = this.cupsules.filter((i) => {
			if (t && i.x < t.x + t.width && t.x < i.x + 16 && i.y < t.y + t.height && t.y < i.y + 16) return n(i.clean), !1;
			if (e.scroll && (i.x--, i.x <= -8)) return !1;
			let a = i.clean ? 1 : 3, o = 93, s = 128, c = 0;
			switch (Math.floor(this.clock / 6) % 3) {
				case 0:
					s = 0, c = 128;
					break;
				case 1: break;
				default:
					o = 95;
					break;
			}
			return r.push({
				dx: i.x,
				dy: i.y,
				attributes: a | 32 | s,
				tileIndex: o
			}, {
				dx: i.x + 8,
				dy: i.y,
				attributes: a | 96 | c,
				tileIndex: o
			}), !0;
		}), r;
	}
	addCupsule(e, t) {
		this.dropCount++, this.cupsules.push({
			x: e,
			y: t,
			clean: (this.dropCount & 15) == 0
		});
	}
}, te = {
	player: {
		frame: 10,
		itemList: [
			[{
				dx: 0,
				dy: 0,
				attributes: 3,
				tileIndex: 75
			}, {
				dx: 8,
				dy: 0,
				attributes: 195,
				tileIndex: 75
			}],
			[
				{
					dx: -8,
					dy: 0,
					attributes: 3,
					tileIndex: 77
				},
				{
					dx: 0,
					dy: 0,
					attributes: 3,
					tileIndex: 79
				},
				{
					dx: 8,
					dy: 0,
					attributes: 195,
					tileIndex: 79
				},
				{
					dx: 16,
					dy: 0,
					attributes: 195,
					tileIndex: 77
				}
			],
			[
				{
					dx: -8,
					dy: 0,
					attributes: 3,
					tileIndex: 81
				},
				{
					dx: 0,
					dy: 0,
					attributes: 3,
					tileIndex: 83
				},
				{
					dx: 8,
					dy: 0,
					attributes: 195,
					tileIndex: 83
				},
				{
					dx: 16,
					dy: 0,
					attributes: 195,
					tileIndex: 81
				}
			],
			[{
				dx: 0,
				dy: 0,
				attributes: 3,
				tileIndex: 85
			}, {
				dx: 8,
				dy: 0,
				attributes: 3,
				tileIndex: 87
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 3,
				tileIndex: 85
			}, {
				dx: 8,
				dy: 0,
				attributes: 3,
				tileIndex: 87
			}]
		]
	},
	small: {
		frame: 6,
		itemList: [
			[{
				dx: 0,
				dy: 0,
				attributes: 0,
				tileIndex: 129
			}, {
				dx: 8,
				dy: 0,
				attributes: 192,
				tileIndex: 129
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 0,
				tileIndex: 131
			}, {
				dx: 8,
				dy: 0,
				attributes: 192,
				tileIndex: 131
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 0,
				tileIndex: 133
			}, {
				dx: 8,
				dy: 0,
				attributes: 192,
				tileIndex: 133
			}]
		]
	},
	normal: {
		frame: 6,
		itemList: [
			[{
				dx: 0,
				dy: 0,
				attributes: 0,
				tileIndex: 117
			}, {
				dx: 8,
				dy: 0,
				attributes: 0,
				tileIndex: 119
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 0,
				tileIndex: 121
			}, {
				dx: 8,
				dy: 0,
				attributes: 0,
				tileIndex: 123
			}],
			[{
				dx: 4,
				dy: 0,
				attributes: 0,
				tileIndex: 125
			}],
			[{
				dx: 4,
				dy: 0,
				attributes: 0,
				tileIndex: 127
			}]
		]
	},
	large: {
		frame: 6,
		itemList: [
			[{
				dx: 0,
				dy: 0,
				attributes: 1,
				tileIndex: 179
			}, {
				dx: 8,
				dy: 0,
				attributes: 1,
				tileIndex: 181
			}],
			[
				{
					dx: -4,
					dy: -8,
					attributes: 1,
					tileIndex: 167
				},
				{
					dx: -4,
					dy: 8,
					attributes: 1,
					tileIndex: 169
				},
				{
					dx: 4,
					dy: -8,
					attributes: 1,
					tileIndex: 171
				},
				{
					dx: 4,
					dy: 8,
					attributes: 1,
					tileIndex: 173
				},
				{
					dx: 12,
					dy: -8,
					attributes: 1,
					tileIndex: 175
				},
				{
					dx: 12,
					dy: 8,
					attributes: 1,
					tileIndex: 177
				}
			],
			[
				{
					dx: -8,
					dy: -8,
					attributes: 3,
					tileIndex: 151
				},
				{
					dx: -8,
					dy: 8,
					attributes: 3,
					tileIndex: 153
				},
				{
					dx: 0,
					dy: -8,
					attributes: 3,
					tileIndex: 155
				},
				{
					dx: 0,
					dy: 8,
					attributes: 3,
					tileIndex: 157
				},
				{
					dx: 8,
					dy: -8,
					attributes: 3,
					tileIndex: 159
				},
				{
					dx: 8,
					dy: 8,
					attributes: 3,
					tileIndex: 161
				},
				{
					dx: 16,
					dy: -8,
					attributes: 3,
					tileIndex: 163
				},
				{
					dx: 16,
					dy: 8,
					attributes: 3,
					tileIndex: 165
				}
			],
			[
				{
					dx: -8,
					dy: -8,
					attributes: 1,
					tileIndex: 135
				},
				{
					dx: -8,
					dy: 8,
					attributes: 1,
					tileIndex: 137
				},
				{
					dx: 0,
					dy: -8,
					attributes: 1,
					tileIndex: 139
				},
				{
					dx: 0,
					dy: 8,
					attributes: 1,
					tileIndex: 141
				},
				{
					dx: 8,
					dy: -8,
					attributes: 1,
					tileIndex: 143
				},
				{
					dx: 8,
					dy: 8,
					attributes: 1,
					tileIndex: 145
				},
				{
					dx: 16,
					dy: -8,
					attributes: 1,
					tileIndex: 147
				},
				{
					dx: 16,
					dy: 8,
					attributes: 1,
					tileIndex: 149
				}
			],
			[
				{
					dx: -4,
					dy: -8,
					attributes: 1,
					tileIndex: 167
				},
				{
					dx: -4,
					dy: 8,
					attributes: 1,
					tileIndex: 169
				},
				{
					dx: 4,
					dy: -8,
					attributes: 1,
					tileIndex: 171
				},
				{
					dx: 4,
					dy: 8,
					attributes: 1,
					tileIndex: 173
				},
				{
					dx: 12,
					dy: -8,
					attributes: 1,
					tileIndex: 175
				},
				{
					dx: 12,
					dy: 8,
					attributes: 1,
					tileIndex: 177
				}
			]
		]
	},
	ameba: {
		frame: 5,
		itemList: [
			[{
				dx: 0,
				dy: 0,
				attributes: 35,
				tileIndex: 251
			}, {
				dx: 8,
				dy: 0,
				attributes: 99,
				tileIndex: 251
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 35,
				tileIndex: 253
			}, {
				dx: 8,
				dy: 0,
				attributes: 99,
				tileIndex: 253
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 35,
				tileIndex: 221
			}, {
				dx: 8,
				dy: 0,
				attributes: 99,
				tileIndex: 221
			}],
			[{
				dx: 0,
				dy: 0,
				attributes: 35,
				tileIndex: 1
			}, {
				dx: 8,
				dy: 0,
				attributes: 99,
				tileIndex: 1
			}]
		]
	}
}, ne = class extends d {
	bombList = [];
	constructor() {
		super();
	}
	onStep(e, t, n) {
		let r = [];
		return this.bombList = this.bombList.filter((t) => {
			e.scroll && t.x--;
			let i = te[t.type], a = Math.floor(t.time / i.frame);
			return a >= i.itemList.length ? (t.cupsule && n({
				x: t.x,
				y: t.y
			}), !1) : (r.push(...i.itemList[a].map((e) => ({
				dx: e.dx + t.x,
				dy: e.dy + t.y,
				attributes: e.attributes,
				tileIndex: e.tileIndex
			}))), t.time++, !0);
		}), r;
	}
	addBomb(e, t, n, r) {
		this.bombList.push({
			x: e,
			y: t,
			type: n,
			time: 0,
			cupsule: r
		});
	}
}, f = {
	...i(0, " GAMEOVR-"),
	...i(48, "0123456789"),
	...i(100, "HIP"),
	"@": 97
};
//#endregion
//#region roms/gradius/bg.ts
function p(e) {
	let t = {};
	for (let n of e.split("\n")) {
		if (n.startsWith("#")) continue;
		let e = n.split(",");
		if (e.length < 3) continue;
		e[0] in t && console.error("Duplicate Key", e[0]);
		let r = {
			data: [String.fromCharCode(parseInt(e[2].substring(0, 2), 16), parseInt(e[2].substring(2, 4), 16)), String.fromCharCode(parseInt(e[2].substring(4, 6), 16), parseInt(e[2].substring(6, 8), 16))],
			flag: parseInt(e[1][1] || "0", 16),
			palette: parseInt(e[1].charAt(0))
		};
		t[e[0]] = r;
	}
	return t;
}
function m(e, t) {
	let n = [], r;
	for (let i of e.split("\n")) {
		if (i.startsWith("#") || i.trim().length === 0) continue;
		let e = i.split(",");
		if (e[0].startsWith("[")) {
			r = {
				start: parseInt(e[0].substring(1, e[0].indexOf("]"))),
				data: []
			}, n.push(r);
			continue;
		}
		let a = [];
		for (let n = 0; n < 13; n++) {
			let r = t[e[n] || "00"];
			r || console.error("Unknown char", e[n], i), a.push(r);
		}
		r.data.push(a);
	}
	return n;
}
function h(e) {
	let t = [];
	for (let n of e) {
		let e = m(n.stage, p(n.charmap));
		if (!n.abstract && t.length > 0) {
			let n = t[t.length - 1], r = n.start + n.data.length;
			e.forEach((e) => e.start += r);
		}
		t.push(...e);
	}
	return t.sort((e, t) => e.start - t.start), t;
}
//#endregion
//#region roms/gradius/enemy.ts
var g = class {
	sprite;
	spriteItems = [];
	clock;
	constructor() {
		this.sprite = {
			x: 0,
			y: 0,
			horizontalFlip: !1,
			verticalFlip: !1,
			items: []
		}, this.clock = 0;
	}
	stepFrame(e, t) {
		this.onStepFrame(e, t), this.clock++, this.sprite.items = this.spriteItems.map((e, t) => this.spriteItems[(t + this.clock) % this.spriteItems.length]);
	}
	entry(e) {
		e.push(this.sprite);
	}
	leave(e) {
		let t = e.indexOf(this.sprite);
		t >= 0 && e.splice(t, 1);
	}
	checkHit(e, t) {
		return this.sprite.width && this.sprite.height && this.sprite.x < t.x + t.width && t.x < this.sprite.x + this.sprite.width && this.sprite.y < t.y + t.height && t.y < this.sprite.y + this.sprite.height ? (this.onHit(e, t), !0) : !1;
	}
	onHit(e, t) {}
	setup(e) {}
	hasShield() {
		return !1;
	}
	shotMissle(e, t, n, r) {
		n ||= {
			x: this.sprite.x + (this.sprite.width || 0) / 2,
			y: this.sprite.y + (this.sprite.height || 0) / 2
		}, t.addMissle(e, n, r);
	}
}, re = [
	{
		dx: 0,
		dy: 16,
		attributes: 2,
		tileIndex: 53
	},
	{
		dx: 8,
		dy: 8,
		attributes: 2,
		tileIndex: 55
	},
	{
		dx: 8,
		dy: 24,
		attributes: 130,
		tileIndex: 55
	},
	{
		dx: 16,
		dy: 0,
		attributes: 2,
		tileIndex: 57
	},
	{
		dx: 16,
		dy: 16,
		attributes: 2,
		tileIndex: 59
	},
	{
		dx: 16,
		dy: 32,
		attributes: 130,
		tileIndex: 57
	},
	{
		dx: 24,
		dy: 0,
		attributes: 2,
		tileIndex: 65
	},
	{
		dx: 24,
		dy: 16,
		attributes: 2,
		tileIndex: 67
	},
	{
		dx: 24,
		dy: 32,
		attributes: 130,
		tileIndex: 65
	},
	{
		dx: 32,
		dy: 0,
		attributes: 2,
		tileIndex: 69
	},
	{
		dx: 32,
		dy: 16,
		attributes: 2,
		tileIndex: 71
	},
	{
		dx: 32,
		dy: 32,
		attributes: 130,
		tileIndex: 69
	}
], ie = class {
	enemyList = [];
	entryList = [];
	removeList = [];
	cupsules = [];
	bombers = [];
	plusPoint;
	missle;
	brokenList;
	constructor(e) {
		this.plusPoint = 0, this.missle = new b(), this.brokenList = e;
	}
	entry(e) {
		return this.entryList.push(e), this;
	}
	remove(e) {
		return this.removeList.push(e), this;
	}
	hasEnemy() {
		return this.enemyList.length > 0 || this.entryList.length > 0;
	}
	stepFrame(e, t, n, r) {
		this.cupsules = [], this.bombers = [];
		for (let t of this.enemyList) {
			t.stepFrame(this, e);
			let i = [];
			for (let e of n) {
				if (this.removeList.includes(t)) break;
				t.checkHit(this, e) && r(e, t) && i.push(e);
			}
			if (i.length > 0) for (let e of i) {
				let t = n.indexOf(e);
				t >= 0 && n.splice(t, 1);
			}
		}
		this.missle.stepFrame(this, e);
		for (let e of n) if (this.missle.checkHit(this, e) && r(e, this.missle)) {
			n.splice(n.indexOf(e), 1);
			break;
		}
		for (let t of n) {
			let n = t.block || {
				x: t.x + t.width / 2,
				y: t.y + t.height / 2
			};
			e.isBlock(n.x, n.y) && (r(t), (t.type === "shot" || t.type === "laser") && this.brokenList.length > 0 && this.brokenList.includes(e.getBlockChar(n.x, n.y)) && e.updateBlock(n.x, n.y, 0, !1));
		}
		return this.removeList.forEach((e) => {
			e.leave(t);
			let n = this.enemyList.indexOf(e);
			n >= 0 && this.enemyList.splice(n, 1);
		}), this.entryList.forEach((n) => {
			n.setup(e), n.entry(t), this.enemyList.push(n);
		}), this.entryList = [], this.removeList = [], this.enemyList.length > 0;
	}
	dropCupsule(e, t) {
		return this.cupsules.push({
			x: e,
			y: t
		}), this;
	}
	addBomb(e, t, n, r = !1) {
		return this.bombers.push({
			x: e,
			y: t,
			type: n,
			cupsule: r
		}), this;
	}
	addPoint(e) {
		return this.plusPoint += e, this;
	}
	addMissle(e, t, n) {
		this.missle.addMissle(e, t, n);
	}
}, _ = class e extends g {
	static spriteItem = [{
		dx: 0,
		dy: -2,
		attributes: 1,
		tileIndex: 14
	}, {
		dx: 8,
		dy: -2,
		attributes: 1,
		tileIndex: 16
	}];
	constructor(t, n) {
		super(), this.sprite.x = t, this.sprite.y = n, this.sprite.width = 16, this.sprite.height = 4, this.spriteItems = e.spriteItem;
	}
	onStepFrame(e, t) {
		this.sprite.x -= 4, this.sprite.x <= -8 && e.remove(this);
	}
	checkHit(e, t) {
		return t.type !== "player" && t.type !== "barrier" ? !1 : super.checkHit(e, t);
	}
	onHit(e, t) {
		t.type === "barrier" && e.remove(this);
	}
}, v = class extends g {
	param;
	life;
	count;
	pos;
	hitArea;
	constructor() {
		super(), this.param = {
			move: 60,
			wait: 60,
			laser: 80,
			speed: 8
		}, this.life = {
			timer: 2400,
			shield: 4,
			count: 8
		}, this.count = {
			move: 0,
			laser: 50
		}, this.spriteItems = re.map((e) => ({ ...e })), this.pos = {
			y: 800,
			ay: 0
		}, this.sprite.x = 256, this.sprite.y = this.pos.y >> 3, this.hitArea = [
			{
				x1: 4,
				y1: 18,
				x2: 8,
				y2: 30
			},
			{
				x1: 8,
				y1: 18,
				x2: 12,
				y2: 30
			},
			{
				x1: 12,
				y1: 18,
				x2: 16,
				y2: 30
			},
			{
				x1: 16,
				y1: 16,
				x2: 32,
				y2: 32
			},
			{
				x1: 0,
				y1: 15,
				x2: 48,
				y2: 18
			},
			{
				x1: 0,
				y1: 30,
				x2: 48,
				y2: 33
			},
			{
				x1: 12,
				y1: 0,
				x2: 48,
				y2: 16
			},
			{
				x1: 12,
				y1: 32,
				x2: 48,
				y2: 48
			}
		];
	}
	setup(e) {
		this.param.laser -= e.rank * 2, this.param.move -= e.rank, this.param.wait -= e.rank * 2, this.param.speed += e.rank >> 1;
	}
	onStepFrame(e, t) {
		if (this.sprite.x > 155) {
			this.sprite.x--;
			return;
		}
		this.pos.ay === 0 ? (this.count.move--, this.count.move <= 0 && (t.playerPos.y + Math.random() * 128 - 64 + 8 < this.sprite.y + 16 ? this.pos.ay = -this.param.speed : this.pos.ay = this.param.speed, this.count.move = Math.round(this.param.move * 8 / this.param.speed))) : (this.pos.y += this.pos.ay, this.pos.y < 18 ? this.pos.y = 16 : this.pos.y > 1280 && (this.pos.y = 1280), this.sprite.y = this.pos.y >> 3, this.count.move--, this.count.move <= 0 && (this.pos.ay = 0, this.count.move = this.param.wait)), this.count.laser--, this.count.laser <= 0 && (e.entry(new _(this.sprite.x + 8, this.sprite.y + 3)), e.entry(new _(this.sprite.x - 8, this.sprite.y + 16)), e.entry(new _(this.sprite.x - 8, this.sprite.y + 28)), e.entry(new _(this.sprite.x + 8, this.sprite.y + 41)), this.count.laser = this.param.laser), this.life.timer--, this.life.timer <= 0 && (this.life.shield = this.life.count = 0, e.remove(this).addBomb(this.sprite.x + 16, this.sprite.y + 16, "large"));
	}
	checkHit(e, t) {
		for (let n = 0; n < this.hitArea.length; n++) {
			let r = this.hitArea[n];
			if (t.x < this.sprite.x + r.x2 && this.sprite.x + r.x1 < t.x + t.width && t.y < this.sprite.y + r.y2 && this.sprite.y + r.y1 < t.y + t.height) return n == 0 && this.sprite.x <= 155 && t.type !== "player" && t.type !== "barrier" && this.onHit(e, t), !0;
		}
		return !1;
	}
	onHit(e, t) {
		if (this.life.count--, this.life.count <= 0) {
			this.life.shield--;
			let t = 500;
			switch (this.life.shield) {
				case 3:
					this.spriteItems[0].tileIndex = 187, this.life.count = 8;
					break;
				case 2:
					this.spriteItems[1].tileIndex = 197, this.spriteItems[2].tileIndex = 197, this.life.count = 8;
					break;
				case 1:
					this.spriteItems[1].tileIndex = 199, this.spriteItems[2].tileIndex = 199, this.life.count = 8;
					break;
				case 0:
					this.spriteItems[1].tileIndex = 201, this.spriteItems[2].tileIndex = 201, this.life.count = 4;
					break;
				default:
					this.life.timer = 0, t = 1e4;
					break;
			}
			e.addPoint(t);
		}
	}
	hasShield() {
		return !0;
	}
	isAlive() {
		return this.life.timer > 0;
	}
}, y = class e extends g {
	mode;
	data;
	static spriteItems = [
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 21
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 23
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 25
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 27
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 2,
			tileIndex: 247
		}, {
			dx: 8,
			dy: 0,
			attributes: 226,
			tileIndex: 21
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 226,
			tileIndex: 27
		}, {
			dx: 8,
			dy: 0,
			attributes: 226,
			tileIndex: 25
		}]
	];
	missle;
	constructor(t, n, r) {
		super(), this.missle = {
			count: 250,
			interval: 100
		}, this.sprite.x = t, this.sprite.y = n, this.data = r, this.mode = 0, this.spriteItems = e.spriteItems[0];
	}
	setup(e) {
		this.missle.interval -= e.rank * 10, this.missle.interval -= e.rank * 4;
	}
	onStepFrame(t, n) {
		this.spriteItems = e.spriteItems[Math.floor(this.clock / 6) % 4], this.mode === 0 ? (this.sprite.x -= 2, this.sprite.x <= 94 && (this.sprite.y < 128 ? this.mode = 1 : this.mode = 2)) : this.mode === 1 ? (this.sprite.x++, this.sprite.y += 2, (this.sprite.y >= 170 || this.sprite.y > n.playerPos.y) && (this.mode = 3)) : this.mode === 2 ? (this.sprite.x++, this.sprite.y -= 2, (this.sprite.y <= 32 || this.sprite.y < n.playerPos.y) && (this.mode = 3)) : (this.sprite.x += 3, this.sprite.x >= 256 && t.remove(this)), this.sprite.x < 256 && (this.missle.count--, this.missle.count <= 0 && (this.shotMissle(n, t), this.missle.count = this.missle.interval));
	}
	onHit(e, t) {
		t.type !== "player" && (this.data.count--, e.remove(this).addBomb(this.sprite.x, this.sprite.y, "small", this.data.count === 0).addPoint(100));
	}
}, b = class extends g {
	missles = [];
	constructor() {
		super(), this.sprite.x = 0, this.sprite.y = 0, this.sprite.width = 0, this.sprite.height = 0;
	}
	onStepFrame(e, t) {
		this.spriteItems = [];
		let n = [];
		for (let e = 0; e < this.missles.length; e++) {
			let r = this.missles[(e + this.clock) % this.missles.length];
			r.x += r.ax, r.y += r.ay;
			let i = r.x >> 4, a = r.y >> 4;
			i <= 0 || i >= 256 || a <= -8 || a >= 208 || t.isBlock(i + 3, a + 3) ? n.push(r) : this.spriteItems.push({
				dx: i,
				dy: a,
				attributes: 35,
				tileIndex: 105
			});
		}
		for (let e of n) {
			let t = this.missles.indexOf(e);
			t >= 0 && this.missles.splice(t, 1);
		}
	}
	checkHit(e, t) {
		if (t.type !== "player" && t.type !== "barrier") return !1;
		for (let e of this.missles) if ((e.x >> 4) + 2 < t.x + t.width && t.x < (e.x >> 4) + 6 && (e.y >> 4) + 2 < t.y + t.height && t.y < (e.y >> 4) + 6) return t.type === "barrier" && this.missles.splice(this.missles.indexOf(e), 1), !0;
		return !1;
	}
	addMissle(e, t, n) {
		n ||= {
			x: e.playerPos.x + 8,
			y: e.playerPos.y + 8
		};
		let r = n.x - t.x, i = n.y - t.y;
		r === 0 && i === 0 && (i = 1);
		let a = Math.sqrt(r * r + i * i), o = a / 200 + .6 + e.rank / 20;
		this.missles.push({
			x: (t.x << 4) - 64,
			y: (t.y << 4) - 64,
			ax: Math.round(r * 16 * o / a),
			ay: Math.round(i * 16 * o / a)
		});
	}
}, ae = class e extends g {
	static spriteItems = [
		[{
			dx: 0,
			dy: 0,
			attributes: 162,
			tileIndex: 49
		}, {
			dx: 8,
			dy: 0,
			attributes: 162,
			tileIndex: 51
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 111
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 113
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 49
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 51
		}]
	];
	move;
	missle;
	constructor(t, n) {
		super(), this.missle = {
			count: 150,
			interval: 150
		}, this.sprite.x = t, this.sprite.y = n, this.move = !0, this.spriteItems = e.spriteItems[0];
	}
	setup(e) {
		this.missle.count -= e.rank * 8, this.missle.interval -= e.rank * 8;
	}
	onStepFrame(t, n) {
		this.sprite.y > n.playerPos.y ? (this.spriteItems = e.spriteItems[2], this.sprite.x--, this.move && this.sprite.y--, this.move = !this.move) : this.sprite.y < n.playerPos.y ? (this.spriteItems = e.spriteItems[0], this.sprite.x--, this.move && this.sprite.y++, this.move = !this.move) : (this.spriteItems = e.spriteItems[1], this.sprite.x -= 2, this.move = !0), this.sprite.x <= -8 ? t.remove(this) : (this.missle.count--, this.missle.count <= 0 && (this.shotMissle(n, t), this.missle.count = this.missle.interval));
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal").addPoint(100);
	}
}, oe = class extends g {
	startPos;
	power;
	missle;
	constructor(e, t, n) {
		super(), this.missle = {
			count: 150,
			interval: 80
		}, this.startPos = {
			x: t,
			y: n
		}, this.power = e;
	}
	setup(e) {
		this.missle.count -= e.rank * 8, this.missle.interval -= e.rank * 4;
	}
	onStepFrame(e, t) {
		this.sprite.x = this.startPos.x - this.clock * 2, this.sprite.y = this.startPos.y + Math.round(Math.sin(this.clock * Math.PI / 30) * 20);
		let n = Math.floor(this.clock / 6) % 4 * 4 + 29, r = (this.power ? 3 : 2) | 32;
		this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: r,
			tileIndex: n
		}, {
			dx: 8,
			dy: 0,
			attributes: r,
			tileIndex: n + 2
		}], this.sprite.x <= -8 ? e.remove(this) : (this.missle.count--, this.missle.count <= 0 && (this.missle.count = this.missle.interval, this.shotMissle(t, e)));
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal", this.power).addPoint(100);
	}
}, se = class extends g {
	missle;
	constructor(e, t, n) {
		super(), this.sprite.y = e, this.sprite.x = 256;
		let r = n ? 3 : 2;
		this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: r | 32,
			tileIndex: 215
		}, {
			dx: 8,
			dy: 0,
			attributes: r | 32,
			tileIndex: 207
		}], this.sprite.verticalFlip = t, this.missle = {
			count: 100,
			interval: 150
		};
	}
	setup(e) {
		this.missle.count -= e.rank * 5, this.missle.interval -= e.rank * 4;
	}
	onStepFrame(e, t) {
		if (t.scroll && (this.sprite.x--, this.sprite.x <= -8)) {
			e.remove(this);
			return;
		}
		let n = t.playerPos.x - this.sprite.x, r = t.playerPos.y - this.sprite.y;
		this.sprite.horizontalFlip = n > 0, Math.abs(n) * 4 < Math.abs(r) ? this.spriteItems[0].tileIndex = 217 : this.spriteItems[0].tileIndex = 215, this.missle.count--, this.missle.count <= 0 && (this.missle.count = this.missle.interval, this.shotMissle(t, e, {
			x: this.sprite.x + 8,
			y: this.sprite.y + (this.sprite.verticalFlip ? 12 : 4)
		}));
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal", (this.spriteItems[0].attributes & 3) == 3).addPoint(100);
	}
}, ce = class extends g {
	mode = 1;
	count = 64;
	rest = 4;
	missle;
	constructor(e, t, n) {
		super(), this.missle = {
			count: 100,
			interval: 100
		}, this.sprite.y = e, this.sprite.x = -8;
		let r = n ? 3 : 2;
		this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: r | 32,
			tileIndex: 61
		}, {
			dx: 8,
			dy: 0,
			attributes: r | 32,
			tileIndex: 63
		}], this.sprite.verticalFlip = t;
	}
	setup(e) {
		this.missle.count -= e.rank * 5, this.missle.interval -= e.rank * 4, this.count += e.rank * 3;
	}
	onStepFrame(e, t) {
		if (this.mode === 0) t.scroll && this.sprite.x--, this.missle.count--, this.missle.count <= 0 && (this.missle.count = this.missle.interval, this.shotMissle(t, e, {
			x: this.sprite.x + 8,
			y: this.sprite.y + (this.sprite.verticalFlip ? 12 : 4)
		})), this.count--, this.count === 0 && (this.rest > 0 ? (this.rest--, this.sprite.x < 128 ? (this.mode = 1, this.count = 64) : t.playerPos.x > this.sprite.x ? (this.mode = 1, this.count = Math.ceil(t.playerPos.x - this.sprite.x + 8)) : (this.mode = -2, this.count = 48)) : (this.mode = -2, this.count = 128));
		else {
			if (this.sprite.x += this.mode, this.sprite.x <= -8 && this.rest === 0) {
				e.remove(this);
				return;
			}
			this.sprite.verticalFlip ? t.isBlock(this.sprite.x + 8, this.sprite.y + 2) ? this.sprite.y += 3 : this.sprite.y > 19 && !t.isBlock(this.sprite.x + 8, this.sprite.y - 1) && (this.sprite.y -= 3) : t.isBlock(this.sprite.x + 8, this.sprite.y + 14) ? this.sprite.y -= 3 : this.sprite.y < 180 && !t.isBlock(this.sprite.x + 8, this.sprite.y + 16) && (this.sprite.y += 3), this.count--, this.count === 0 && (this.mode = 0, this.count = 50);
		}
		if (this.mode === 0) {
			let e = t.playerPos.x - this.sprite.x;
			this.sprite.horizontalFlip = e > 0, this.spriteItems[0].tileIndex = 61, this.spriteItems[1].tileIndex = 63;
		} else this.sprite.horizontalFlip = this.mode > 0, Math.ceil(this.clock / 6) & 1 ? (this.spriteItems[0].tileIndex = 53, this.spriteItems[1].tileIndex = 55) : (this.spriteItems[0].tileIndex = 57, this.spriteItems[1].tileIndex = 59);
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal", (this.spriteItems[0].attributes & 3) == 3).addPoint(100);
	}
}, le = class e extends g {
	baseY;
	count = 0;
	addX = -2;
	rest = 4;
	missle;
	static spriteItems = [
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 67
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 69
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 71
		}, {
			dx: 8,
			dy: 0,
			attributes: 98,
			tileIndex: 71
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 98,
			tileIndex: 69
		}, {
			dx: 8,
			dy: 0,
			attributes: 98,
			tileIndex: 67
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 65
		}, {
			dx: 8,
			dy: 0,
			attributes: 98,
			tileIndex: 65
		}]
	];
	power;
	constructor(e, t) {
		super(), this.missle = {
			count: 150,
			interval: 150
		}, this.power = t, this.sprite.y = e, this.sprite.x = 256, this.baseY = e;
	}
	setup(e) {
		this.missle.count -= e.rank * 6, this.missle.interval -= e.rank * 5;
	}
	onStepFrame(t, n) {
		let r = this.baseY - Math.round(Math.sin(Math.PI * this.count / 48) * 40);
		this.sprite.x += this.addX, this.sprite.y = r, this.count++, r >= this.baseY && this.count > 24 && (this.count = 0, this.rest--, this.rest > 0 && this.sprite.x < 128 ? this.addX = 2 : this.addX = -2), this.spriteItems = e.spriteItems[Math.floor(this.clock / 6) % 4], this.power && (this.spriteItems = this.spriteItems.map((e) => ({
			...e,
			attributes: 3 | e.attributes
		}))), this.sprite.x <= -8 ? t.remove(this) : (this.missle.count--, this.missle.count <= 0 && (this.missle.count = this.missle.interval, this.shotMissle(n, t)));
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal", this.power).addPoint(100);
	}
}, ue = class extends g {
	life;
	rushList = [];
	constructor(e, t) {
		super(), this.rushList.push({
			wait: 48,
			count: 4,
			interval: 16
		}), this.life = 4, this.sprite.x = 256, this.sprite.y = e, this.sprite.verticalFlip = t, this.spriteItems = [
			{
				dx: 0,
				dy: 0,
				attributes: 34,
				tileIndex: 209
			},
			{
				dx: 24,
				dy: 0,
				attributes: 98,
				tileIndex: 209
			},
			{
				dx: 0,
				dy: 16,
				attributes: 34,
				tileIndex: 211
			},
			{
				dx: 8,
				dy: 16,
				attributes: 34,
				tileIndex: 213
			},
			{
				dx: 16,
				dy: 16,
				attributes: 98,
				tileIndex: 213
			},
			{
				dx: 24,
				dy: 16,
				attributes: 98,
				tileIndex: 211
			}
		];
	}
	setup(e) {
		e.rank <= 7 ? this.rushList.push({
			wait: 48,
			count: (e.rank >> 1) + 1,
			interval: 16
		}) : this.rushList.push({
			wait: 40,
			count: 4,
			interval: 16
		}, {
			wait: 40,
			count: (e.rank - 6 >> 1) + 1,
			interval: 16
		});
	}
	onStepFrame(e, t) {
		if (t.scroll && (this.sprite.x--, this.sprite.x <= -24)) {
			e.remove(this);
			return;
		}
		if (this.rushList.length > 0) {
			let t = this.rushList[0];
			t.wait--, t.wait <= 0 && (t.wait = t.interval, t.count--, e.entry(new de(this.sprite.x + 8, this.sprite.y + 8, this.sprite.verticalFlip ? 2 : -2)), t.count === 0 && this.rushList.splice(0, 1));
		}
	}
	onHit(e, t) {
		if (!(t.type === "player" || t.type === "barrier")) {
			if (this.life--, this.life < 0) {
				e.remove(this).addBomb(this.sprite.x + 8, this.sprite.y + 8, "large").addPoint(1e3);
				return;
			}
			this.life === 0 && this.spriteItems.forEach((e) => {
				e.attributes |= 3;
			});
		}
	}
	hasShield() {
		return this.life > 0;
	}
}, de = class e extends g {
	mode;
	static spriteItems = [];
	missle;
	constructor(t, n, r) {
		if (super(), this.missle = {
			count: 150,
			interval: 40
		}, e.spriteItems.length === 0) for (let t = 0; t < 8; t++) {
			let n = [{
				dx: 0,
				dy: 0,
				attributes: 34,
				tileIndex: 241
			}, {
				dx: 8,
				dy: 0,
				attributes: 98,
				tileIndex: 241
			}];
			t < 4 ? (n[0].tileIndex += t * 2, n[1].tileIndex += t * 2) : (n[0].tileIndex += (8 - t) * 2, n[1].tileIndex += (8 - t) * 2, n[0].attributes |= 128, n[1].attributes |= 128), e.spriteItems.push(n);
		}
		this.sprite.x = t, this.sprite.y = n, this.mode = r, this.spriteItems = e.spriteItems[0];
	}
	setup(e) {
		this.missle.count -= e.rank * 6, this.missle.interval -= e.rank;
	}
	onStepFrame(t, n) {
		if (this.mode === 0) {
			if (this.sprite.x -= 2, this.sprite.x <= -8) {
				t.remove(this);
				return;
			}
		} else this.sprite.y += this.mode, n.scroll && this.sprite.x--, this.mode < 0 ? n.playerPos.y >= this.sprite.y && (this.mode = 0) : n.playerPos.y <= this.sprite.y && (this.mode = 0);
		this.missle.count--, this.missle.count <= 0 && (this.shotMissle(n, t), this.missle.count = this.missle.interval), this.spriteItems = e.spriteItems[this.clock >> 2 & 7];
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal").addPoint(100);
	}
}, fe = class e extends g {
	static spriteItems = [{
		dx: 0,
		dy: 0,
		attributes: 35,
		tileIndex: 189
	}, {
		dx: 8,
		dy: 0,
		attributes: 35,
		tileIndex: 191
	}];
	pos;
	constructor(t, n, r) {
		super(), this.sprite.x = t, this.sprite.y = n;
		let i = r ? 180 : 20, a = 25 + Math.random() * 5, o = a * (a + 1) / 2, s = (i - n) * (Math.random() * .4 + .6) / o * a * 16, c = -s / a, l = Math.random() * 300 - 30, u = Math.round((l - t) / a / 2 * 16);
		this.pos = {
			x: t << 4,
			y: n << 4,
			ax: u,
			ay: Math.round(s),
			g: Math.round(c)
		}, this.spriteItems = e.spriteItems;
	}
	onStepFrame(e, t) {
		this.pos.x += this.pos.ax, this.pos.y += this.pos.ay, this.pos.ay += this.pos.g, this.sprite.x = Math.round(this.pos.x / 16), this.sprite.y = Math.round(this.pos.y / 16), (this.sprite.x <= -8 || this.sprite.x >= 256 || this.sprite.y <= -8 || this.sprite.y >= 204 || t.isBlock(this.sprite.x + 8, this.sprite.y + 8)) && e.remove(this);
	}
	onHit(e, t) {
		e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal");
	}
}, pe = class extends g {
	count;
	reverseFlag;
	constructor(e, t, n, r) {
		super(), this.sprite.x = e, this.sprite.y = t, this.sprite.width = 16, this.sprite.height = 16, this.spriteItems = [], this.count = n, this.reverseFlag = r;
	}
	onStepFrame(e, t) {
		if (t.scroll && (this.sprite.x--, this.sprite.x <= -8)) {
			e.remove(this);
			return;
		}
		if (this.count--, this.count <= 0) {
			e.remove(this);
			return;
		}
		Math.random() < .1 && e.entry(new fe(this.sprite.x, this.sprite.y + (this.reverseFlag ? 8 : -8), this.reverseFlag));
	}
}, x = class extends g {
	pos;
	missle;
	option;
	constructor(e, t, n = !0, r) {
		super(), this.missle = {
			count: n ? 80 : 1e4,
			interval: 100
		}, this.option = r, this.pos = {
			x: e << 4,
			y: t << 4,
			ax: 0,
			ay: 0
		}, this.sprite.x = e, this.sprite.y = t, this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 197
		}, {
			dx: 8,
			dy: 0,
			attributes: 97,
			tileIndex: 197
		}];
	}
	setup(e) {
		this.option && this.option.count++;
		let t = 16 + e.rank, n = (e.playerPos.x << 4) - this.pos.x, r = (e.playerPos.y << 4) - this.pos.y, i = Math.sqrt(n * n + r * r);
		i === 0 && (i = 1), this.pos.ax = n * t / i, this.pos.ay = r * t / i, this.missle.count -= e.rank * 4, this.missle.interval -= e.rank * 4;
	}
	onStepFrame(e, t) {
		if (this.clock < 33) {
			this.clock === 12 ? (this.spriteItems[0].tileIndex = 199, this.spriteItems[1].tileIndex = 199) : this.clock === 24 && (this.spriteItems[0].tileIndex = 201, this.spriteItems[1].tileIndex = 201);
			return;
		} else this.clock === 33 ? (this.spriteItems[0].tileIndex = 203, this.spriteItems[1].tileIndex = 203) : (this.pos.x += this.pos.ax, this.pos.y += this.pos.ay, this.sprite.x = Math.round(this.pos.x / 16), this.sprite.y = Math.round(this.pos.y / 16), this.sprite.x <= -8 || this.sprite.x >= 256 || this.sprite.y <= -8 || this.sprite.y >= 204 ? (this.option && this.option.count--, e.remove(this)) : (this.missle.count--, this.missle.count <= 0 && (this.shotMissle(t, e), this.missle.count = this.missle.interval)));
	}
	checkHit(e, t) {
		return this.clock < 33 ? !1 : super.checkHit(e, t);
	}
	onHit(e, t) {
		t.type !== "player" && (e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal").addPoint(100), this.option && this.option.count--);
	}
}, me = class e extends g {
	missle;
	data;
	static tileList = [
		88,
		92,
		236,
		-92,
		-88,
		-84,
		80,
		84
	];
	dy;
	constructor(e, t, n) {
		super(), this.sprite.x = e, this.sprite.y = t, this.data = n, this.missle = {
			count: 150,
			interval: 200
		}, this.dy = 0, this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 88
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 90
		}];
	}
	setup(e) {
		this.missle.count -= e.rank * 6, this.missle.interval -= e.rank * 5;
	}
	onStepFrame(t, n) {
		if (this.sprite.x--, this.clock & 1 && (this.sprite.y += this.dy), this.sprite.x <= -8 || this.sprite.y <= -8 || this.sprite.y >= 204) {
			t.remove(this);
			return;
		}
		this.data.pos.includes(this.sprite.x) && (n.playerPos.y > this.sprite.y ? this.dy = Math.min(1, this.dy + 1) : this.dy = Math.max(-1, this.dy - 1)), this.missle.count--, this.missle.count <= 0 && (this.shotMissle(n, t), this.missle.count = this.missle.interval);
		let r = (this.sprite.x >> 3) % e.tileList.length, i = e.tileList[r];
		this.spriteItems[0].tileIndex = Math.abs(i), this.spriteItems[1].tileIndex = Math.abs(i) + 2, this.sprite.horizontalFlip = i < 0;
	}
	onHit(e, t) {
		t.type !== "player" && (this.data.count--, e.remove(this).addBomb(this.sprite.x, this.sprite.y, "small", this.data.count <= 0).addPoint(100));
	}
}, he = class e extends g {
	static spriteItems = [
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 227
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 229
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 231
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 233
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 235
		}, {
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 237
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 225
		}, {
			dx: 8,
			dy: 0,
			attributes: 98,
			tileIndex: 225
		}]
	];
	missle;
	data;
	baseY;
	ax = -2;
	ay = -17;
	constructor(t, n, r, i) {
		super(), this.baseY = n, this.ay = r, this.sprite.x = t, this.sprite.y = n, this.data = i, this.missle = {
			count: 100,
			interval: 150
		}, this.spriteItems = e.spriteItems[0];
	}
	setup(e) {
		this.missle.count -= e.rank * 5, this.missle.interval -= e.rank * 6;
	}
	onStepFrame(t, n) {
		if (this.sprite.x += this.ax, this.ax < 0) this.sprite.x <= 42 ? this.ax = 2 : this.sprite.x > 256 && (this.clock = 0);
		else if (this.sprite.x >= 256) {
			t.remove(this);
			return;
		}
		this.sprite.y = this.baseY + Math.round(Math.sin((this.sprite.x - 42) % 68 / 68 * Math.PI) * this.ay), this.missle.count--, this.missle.count <= 0 && (this.shotMissle(n, t), this.missle.count = this.missle.interval), this.spriteItems = e.spriteItems[Math.floor(this.clock / 6) % 4];
	}
	onHit(e, t) {
		t.type !== "player" && (this.data.count--, e.remove(this).addBomb(this.sprite.x, this.sprite.y, "small", this.data.count <= 0).addPoint(100));
	}
}, S = class e extends g {
	static spriteItems = [
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 74
		}, {
			dx: 8,
			dy: 0,
			attributes: 33,
			tileIndex: 76
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 78
		}, {
			dx: 8,
			dy: 0,
			attributes: 97,
			tileIndex: 78
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 97,
			tileIndex: 76
		}, {
			dx: 8,
			dy: 0,
			attributes: 97,
			tileIndex: 74
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 78
		}, {
			dx: 8,
			dy: 0,
			attributes: 97,
			tileIndex: 78
		}]
	];
	ay;
	constructor(t, n, r) {
		super(), this.ay = r, this.sprite.x = t, this.sprite.y = n, this.spriteItems = e.spriteItems[0];
	}
	onStepFrame(t, n) {
		if (this.sprite.x--, this.sprite.y += this.ay, this.clock & 1 && this.sprite.x--, this.sprite.x <= -8 || this.sprite.y <= -8 || this.sprite.y >= 204) {
			t.remove(this);
			return;
		}
		this.spriteItems = e.spriteItems[this.clock >> 4 & 3];
	}
	hasShield() {
		return !0;
	}
	onHit(e, t) {
		t.type === "barrier" && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal");
	}
}, C = class e extends g {
	static spriteItems = [[
		{
			dx: 0,
			dy: 0,
			attributes: 34,
			tileIndex: 64
		},
		{
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 66
		},
		{
			dx: 16,
			dy: 0,
			attributes: 34,
			tileIndex: 68
		},
		{
			dx: 24,
			dy: 0,
			attributes: 34,
			tileIndex: 70
		},
		{
			dx: 0,
			dy: 16,
			attributes: 162,
			tileIndex: 64
		},
		{
			dx: 8,
			dy: 16,
			attributes: 162,
			tileIndex: 66
		},
		{
			dx: 16,
			dy: 16,
			attributes: 162,
			tileIndex: 68
		},
		{
			dx: 24,
			dy: 16,
			attributes: 162,
			tileIndex: 70
		}
	], [
		{
			dx: 8,
			dy: 0,
			attributes: 34,
			tileIndex: 72
		},
		{
			dx: 16,
			dy: 0,
			attributes: 34,
			tileIndex: 68
		},
		{
			dx: 24,
			dy: 0,
			attributes: 34,
			tileIndex: 70
		},
		{
			dx: 8,
			dy: 16,
			attributes: 162,
			tileIndex: 72
		},
		{
			dx: 16,
			dy: 16,
			attributes: 162,
			tileIndex: 68
		},
		{
			dx: 24,
			dy: 16,
			attributes: 162,
			tileIndex: 70
		}
	]];
	restRight = 20;
	shot;
	life = 2;
	constructor(t) {
		super(), this.sprite.x = 256, this.sprite.y = t, this.shot = {
			count: 64,
			mode: 0,
			mode0Count: 64,
			mode1Count: 48
		}, this.spriteItems = e.spriteItems[0];
	}
	setup(e) {
		this.restRight += e.rank, this.shot.count -= e.rank * 2, this.shot.mode0Count -= e.rank * 2, this.shot.mode1Count -= e.rank, this.life += e.rank >> 4;
	}
	onStepFrame(t, n) {
		if (n.playerPos.x > this.sprite.x && this.restRight > 0) this.sprite.x += 4, this.restRight--;
		else if (this.sprite.x--, this.sprite.x <= -24) {
			t.remove(this);
			return;
		}
		if (this.clock & 1 && (n.playerPos.y > this.sprite.y + 8 ? this.sprite.y++ : this.sprite.y--), this.shot.count--, this.shot.count <= 0) if (this.shot.mode === 0) {
			this.shot.count = this.shot.mode1Count, this.shot.mode = 1, this.spriteItems = e.spriteItems[1];
			let n = this.sprite.x + 8, r = this.sprite.y + 8;
			t.entry(new S(n, r, 0)), t.entry(new S(n, r, -1)), t.entry(new S(n, r, 1));
		} else this.shot.count = this.shot.mode0Count, this.shot.mode = 0, this.spriteItems = e.spriteItems[0];
	}
	checkHit(e, t) {
		let n = 0, r = 0;
		t.x > this.sprite.x + 16 ? n = t.x - (this.sprite.x + 16) : t.x + t.width < this.sprite.x + 16 && (n = t.x + t.width - (this.sprite.x + 16)), t.y > this.sprite.y + 16 ? r = t.y - (this.sprite.y + 16) : t.y + t.height < this.sprite.y + 16 && (r = this.sprite.y + 16 - (t.y + t.height));
		let i = n * n + r * r;
		if (this.shot.mode === 1) {
			if (t.x < this.sprite.x + 24 && this.sprite.x + 8 < t.x + t.width && this.sprite.y < t.y + t.height && t.y < this.sprite.y + 32) return this.life--, this.life <= 0 && e.remove(this).addBomb(this.sprite.x + 8, this.sprite.y + 8, "large").addPoint(3e3), !0;
			if (n > 0 && i < 256) return !0;
		} else if (i < 256) return !0;
		return !1;
	}
	hasShield() {
		return this.life > 0;
	}
}, ge = class e extends g {
	static spriteItems = [{
		dx: 0,
		dy: 0,
		attributes: 33,
		tileIndex: 243
	}, {
		dx: 8,
		dy: 0,
		attributes: 225,
		tileIndex: 243
	}];
	pos;
	constructor(t, n, r, i) {
		super(), this.pos = {
			x: t << 4,
			y: n << 4,
			ax: r,
			ay: i
		}, this.sprite.x = t, this.sprite.y = n, this.spriteItems = e.spriteItems;
	}
	onStepFrame(e, t) {
		this.pos.x += this.pos.ax, this.pos.y += this.pos.ay, this.sprite.x = Math.round(this.pos.x / 16), this.sprite.y = Math.round(this.pos.y / 16), (this.sprite.x <= -8 || this.sprite.x >= 256 || this.sprite.y <= -8 || this.sprite.y >= 204 || t.isBlock(this.sprite.x + 7, this.sprite.y + 7)) && e.remove(this);
	}
	onHit(e, t) {
		t.type !== "player" && t.type !== "erase" && e.remove(this).addPoint(100).addBomb(this.sprite.x, this.sprite.y, "small");
	}
}, _e = [
	{
		width: 16,
		height: 8,
		ring: {
			dx: 0,
			dy: -8
		},
		offset: 64,
		broken: [
			{
				dx: -40,
				dy: 8,
				tile: 190
			},
			{
				dx: -32,
				dy: 8,
				tile: 191
			},
			{
				dx: -24,
				dy: 8,
				tile: 192
			},
			{
				dx: -16,
				dy: 8,
				tile: 193
			},
			{
				dx: -8,
				dy: 8,
				tile: 162
			},
			{
				dx: 0,
				dy: 8,
				tile: 163
			},
			{
				dx: 8,
				dy: 8,
				tile: 194
			},
			{
				dx: 16,
				dy: 8,
				tile: 195
			},
			{
				dx: -24,
				dy: 0,
				tile: 0
			},
			{
				dx: -16,
				dy: 0,
				tile: 187
			},
			{
				dx: -8,
				dy: 0,
				tile: 188
			},
			{
				dx: 0,
				dy: 0,
				tile: 189
			},
			{
				dx: 8,
				dy: 0,
				tile: 0
			}
		],
		tile: [{
			dx: 0,
			dy: 0,
			tile: [40, 207]
		}, {
			dx: 8,
			dy: 0,
			tile: [41, 124]
		}]
	},
	{
		width: 16,
		height: 16,
		offset: 32,
		ring: {
			dx: 0,
			dy: 0
		},
		broken: [
			{
				dx: -32,
				dy: -24,
				tile: 0
			},
			{
				dx: -24,
				dy: -24,
				tile: 0
			},
			{
				dx: -16,
				dy: -24,
				tile: 0
			},
			{
				dx: -32,
				dy: -16,
				tile: 0
			},
			{
				dx: -24,
				dy: -16,
				tile: 0
			},
			{
				dx: -16,
				dy: -16,
				tile: 0
			},
			{
				dx: -8,
				dy: -16,
				tile: 0
			},
			{
				dx: 0,
				dy: -16,
				tile: 0
			},
			{
				dx: -24,
				dy: -8,
				tile: 0
			},
			{
				dx: -16,
				dy: -8,
				tile: 0
			},
			{
				dx: -8,
				dy: -8,
				tile: 0
			},
			{
				dx: 0,
				dy: -8,
				tile: 0
			},
			{
				dx: -16,
				dy: 0,
				tile: 0
			},
			{
				dx: -8,
				dy: 0,
				tile: 0
			},
			{
				dx: 0,
				dy: 0,
				tile: 0
			},
			{
				dx: -8,
				dy: 0,
				tile: 187
			},
			{
				dx: 0,
				dy: 0,
				tile: 188
			},
			{
				dx: 8,
				dy: 0,
				tile: 189
			},
			{
				dx: -32,
				dy: 8,
				tile: 190
			},
			{
				dx: -24,
				dy: 8,
				tile: 191
			},
			{
				dx: -16,
				dy: 8,
				tile: 192
			},
			{
				dx: -8,
				dy: 8,
				tile: 193
			},
			{
				dx: 0,
				dy: 8,
				tile: 162
			},
			{
				dx: 8,
				dy: 8,
				tile: 163
			},
			{
				dx: 16,
				dy: 8,
				tile: 194
			},
			{
				dx: 24,
				dy: 8,
				tile: 195
			}
		],
		tile: [
			{
				dx: 0,
				dy: 0,
				tile: [36, 176]
			},
			{
				dx: 8,
				dy: 0,
				tile: [37, 0]
			},
			{
				dx: 8,
				dy: 8,
				tile: [39, 177]
			}
		]
	},
	{
		width: 16,
		height: 8,
		offset: 64,
		ring: {
			dx: 0,
			dy: 0
		},
		broken: [
			{
				dx: -40,
				dy: -8,
				tile: 225
			},
			{
				dx: -32,
				dy: -8,
				tile: 226
			},
			{
				dx: -24,
				dy: -8,
				tile: 227
			},
			{
				dx: -16,
				dy: -8,
				tile: 228
			},
			{
				dx: -8,
				dy: -8,
				tile: 229
			},
			{
				dx: 0,
				dy: -8,
				tile: 230
			},
			{
				dx: 8,
				dy: -8,
				tile: 231
			},
			{
				dx: 16,
				dy: -8,
				tile: 232
			},
			{
				dx: -32,
				dy: 0,
				tile: 0
			},
			{
				dx: -24,
				dy: 0,
				tile: 233
			},
			{
				dx: -16,
				dy: 0,
				tile: 234
			},
			{
				dx: -8,
				dy: 0,
				tile: 235
			},
			{
				dx: 0,
				dy: 0,
				tile: 0
			},
			{
				dx: 8,
				dy: 0,
				tile: 0
			}
		],
		tile: [{
			dx: 0,
			dy: 0,
			tile: [46, 217]
		}, {
			dx: 8,
			dy: 0,
			tile: [47, 218]
		}]
	},
	{
		width: 16,
		height: 16,
		offset: 128,
		ring: {
			dx: 0,
			dy: 0
		},
		broken: [
			{
				dx: 0,
				dy: 0,
				tile: 0
			},
			{
				dx: -16,
				dy: 8,
				tile: 185
			},
			{
				dx: -8,
				dy: 8,
				tile: 186
			},
			{
				dx: 0,
				dy: 8,
				tile: 130
			},
			{
				dx: 8,
				dy: 8,
				tile: 131
			},
			{
				dx: 16,
				dy: 8,
				tile: 181
			},
			{
				dx: 24,
				dy: 8,
				tile: 182
			},
			{
				dx: 32,
				dy: 8,
				tile: 183
			},
			{
				dx: 40,
				dy: 8,
				tile: 184
			},
			{
				dx: 8,
				dy: -8,
				tile: 0
			},
			{
				dx: 16,
				dy: -8,
				tile: 0
			},
			{
				dx: 8,
				dy: 0,
				tile: 178
			},
			{
				dx: 16,
				dy: 0,
				tile: 179
			},
			{
				dx: 24,
				dy: -8,
				tile: 0
			},
			{
				dx: 32,
				dy: -8,
				tile: 0
			},
			{
				dx: 24,
				dy: 0,
				tile: 180
			},
			{
				dx: 8,
				dy: -16,
				tile: 0
			},
			{
				dx: 16,
				dy: -16,
				tile: 0
			},
			{
				dx: 24,
				dy: -24,
				tile: 0
			},
			{
				dx: 32,
				dy: -24,
				tile: 0
			},
			{
				dx: 40,
				dy: -24,
				tile: 0
			},
			{
				dx: 24,
				dy: -16,
				tile: 0
			},
			{
				dx: 32,
				dy: -16,
				tile: 0
			},
			{
				dx: 40,
				dy: -16,
				tile: 0
			}
		],
		tile: [
			{
				dx: 0,
				dy: 0,
				tile: [32, 0]
			},
			{
				dx: 8,
				dy: 0,
				tile: [33, 143]
			},
			{
				dx: 0,
				dy: 8,
				tile: [34, 144]
			}
		]
	}
], ve = class extends g {
	mode;
	life = 4;
	data;
	constructor(e, t) {
		super(), this.sprite.x = 256, this.sprite.y = e, this.data = _e[t], this.mode = {
			mode: 0,
			count: 64,
			mode0Count: 112,
			mode1Count: 80,
			shotInterval: 28
		}, this.sprite.width = 16, this.sprite.height = 16, this.spriteItems = [];
	}
	setup(e) {
		this.mode.shotInterval -= e.rank, this.mode.mode0Count -= e.rank * 2;
	}
	shotRing(e) {
		let t = this.sprite.x + this.data.ring.dx, n = this.sprite.y + this.data.ring.dy, r = e.playerPos.x - t, i = e.playerPos.y - n, a = Math.sqrt(r * r + i * i);
		return new ge(t, n, Math.round(r * 16 / a), Math.round(i * 16 / a));
	}
	onStepFrame(e, t) {
		if (t.scroll) {
			if (this.sprite.x--, this.sprite.x <= 16) {
				this.changeMode(0, t), e.remove(this);
				return;
			}
		} else if (this.life <= 0) {
			for (let e of this.data.broken) t.updateBlock(this.sprite.x + e.dx, this.sprite.y + e.dy, e.tile, e.tile !== 0);
			e.remove(this).addBomb(this.sprite.x, this.sprite.y + this.sprite.height / 2 - 8, "normal");
			return;
		}
		this.mode.count > 0 ? (this.mode.mode === 1 && this.mode.count % this.mode.shotInterval === 0 && e.entry(this.shotRing(t)), this.mode.count--) : this.mode.mode === 0 ? this.sprite.x < t.playerPos.x + this.data.offset && this.changeMode(1, t) : this.changeMode(0, t);
	}
	changeMode(e, t) {
		this.mode.mode = e, this.mode.count = e === 0 ? this.mode.mode0Count : this.mode.mode1Count;
		for (let n of this.data.tile) t.updateBlock(this.sprite.x + n.dx, this.sprite.y + n.dy, n.tile[e], e === 0);
	}
	checkHit(e, t) {
		return this.mode.mode !== 0 && super.checkHit(e, t);
	}
	onHit(e, t) {
		(t.type === "laser" || t.type === "missle" || t.type === "shot") && this.life--;
	}
}, ye = class e extends g {
	static spriteItem = [
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 240
		}, {
			dx: 8,
			dy: 0,
			attributes: 33,
			tileIndex: 242
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 240
		}, {
			dx: 8,
			dy: 0,
			attributes: 33,
			tileIndex: 244
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 240
		}, {
			dx: 8,
			dy: 0,
			attributes: 33,
			tileIndex: 246
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 248
		}, {
			dx: 8,
			dy: 0,
			attributes: 33,
			tileIndex: 250
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 240
		}, {
			dx: 8,
			dy: 0,
			attributes: 161,
			tileIndex: 246
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 33,
			tileIndex: 240
		}, {
			dx: 8,
			dy: 0,
			attributes: 161,
			tileIndex: 244
		}]
	];
	data;
	missle;
	constructor(t, n, r) {
		super(), this.sprite.x = t, this.sprite.y = n, this.data = r, this.missle = {
			count: 100,
			interval: 100
		}, this.spriteItems = e.spriteItem[0];
	}
	setup(e) {
		this.missle.count -= e.rank * 4, this.missle.interval -= e.rank * 2;
	}
	onStepFrame(t, n) {
		if (this.sprite.x--, this.sprite.x <= -8) {
			t.remove(this);
			return;
		}
		let r = (512 - this.sprite.x >> 2) % e.spriteItem.length;
		this.spriteItems = e.spriteItem[r], this.missle.count--, this.missle.count <= 0 && (this.shotMissle(n, t), this.missle.count = this.missle.interval);
	}
	onHit(e, t) {
		t.type !== "player" && (this.data.count--, e.remove(this).addBomb(this.sprite.x, this.sprite.y, "normal", this.data.count === 0).addPoint(100));
	}
}, be = class extends g {
	dir;
	handDirs;
	life = 5;
	mode;
	missle;
	constructor(e) {
		if (super(), this.missle = {
			count: 60,
			interval: 30
		}, this.mode = {
			count: 100,
			target: !0
		}, this.sprite.width = 8, this.sprite.height = 8, this.dir = e, this.handDirs = [], e < 12) for (let e = 0; e < 6; e++) this.handDirs.push(e);
		else for (let e = 0; e < 6; e++) this.handDirs.push(-e);
		this.spriteItems = [];
		for (let e = 0; e < 6; e++) this.spriteItems.push({
			dx: 0,
			dy: 0,
			attributes: (e % 3 == 2 ? 2 : 1) | 32,
			tileIndex: 247
		});
	}
	setup(e) {
		this.missle.count -= e.rank, this.missle.interval -= e.rank;
	}
	getAdd(e) {
		let t = Math.PI * (e + this.dir) / 12;
		return {
			ax: Math.round(Math.cos(t) * 8.5),
			ay: Math.round(-Math.sin(t) * 8.5)
		};
	}
	moveHand(e, t, n) {
		let r = null, i = this.handDirs[t - 1] || 0, a = this.handDirs[t];
		a < i - 2 ? (a = i - 2, n = !0) : a > i + 2 && (a = i + 2, n = !0), this.handDirs[t] = a, n || (e < a ? a > i - 2 && (a--, n = !0) : e > a && a < i + 2 && (a++, n = !0), this.handDirs[t] = a), t < this.handDirs.length - 1 && (t >= 2 && (e > 0 ? e++ : e < 0 && e--), r = this.moveHand(e, t + 1, n));
		let o = this.getAdd(a), s = this.spriteItems[t - 1]?.dx || 0, c = this.spriteItems[t - 1]?.dy || 0;
		if (this.spriteItems[t].dx = s + o.ax, this.spriteItems[t].dy = c + o.ay, t === this.spriteItems.length - 1) {
			let e = (a + this.dir) % 24 >> 1, n = 253;
			e % 3 == 1 ? n = 251 : (e + 4) % 6 < 2 && (n = 249), this.spriteItems[t].tileIndex = n, e >= 6 ? (this.spriteItems[t].attributes |= 128, this.spriteItems[t].dy -= 8) : this.spriteItems[t].attributes &= -129, (e + 10) % 12 >= 6 ? this.spriteItems[t].attributes |= 64 : this.spriteItems[t].attributes &= -65, this.missle.count--, this.missle.count <= 0 && (this.missle.count = this.missle.interval, r = {
				x: this.sprite.x + s + o.ax + 4,
				y: this.sprite.y + c + o.ay + 4
			});
		}
		return r;
	}
	setPos(e, t, n, r) {
		return this.life === 0 ? null : (this.mode.count--, this.mode.count <= 0 && (this.mode.target = !this.mode.target, this.mode.count = Math.round(50 + Math.random() * (this.mode.target ? 100 : 30))), this.sprite.x = e, this.sprite.y = t, this.mode.target ? (n = (n + 24 - this.dir) % 24, n >= 12 && (n -= 24)) : n = 0, this.moveHand(n, 0, r));
	}
	onStepFrame(e, t) {}
	hasShield() {
		return !0;
	}
	checkHit(e, t) {
		for (let n = 0; n < this.spriteItems.length; n++) {
			let r = this.spriteItems[(n + 2) % this.spriteItems.length], i = r.dx + this.sprite.x, a = r.dy + this.sprite.y;
			if (r.attributes & 128 && (a += 8), i < t.x + t.width && t.x < i + 8 && a < t.y + t.height && t.y < a + 8) return n === 0 && (this.life--, this.life === 0 && e.remove(this).addBomb(i - 4, a - 4, "normal").addPoint(1e3)), !0;
		}
		return !1;
	}
	remove(e, t) {
		this.life > 0 && (e.remove(this), t && e.addBomb(this.sprite.x + this.spriteItems[2].dx - 4, this.sprite.y + this.spriteItems[2].dy - 4, "normal"));
	}
}, w = class e extends g {
	static spriteItem = [
		[
			{
				dx: 0,
				dy: -8,
				attributes: 35,
				tileIndex: 55
			},
			{
				dx: 8,
				dy: -8,
				attributes: 35,
				tileIndex: 59
			},
			{
				dx: 0,
				dy: 8,
				attributes: 35,
				tileIndex: 57
			},
			{
				dx: 8,
				dy: 8,
				attributes: 35,
				tileIndex: 61
			},
			{
				dx: -8,
				dy: 0,
				attributes: 35,
				tileIndex: 53
			},
			{
				dx: 16,
				dy: 0,
				attributes: 35,
				tileIndex: 63
			}
		],
		[
			{
				dx: 0,
				dy: -8,
				attributes: 35,
				tileIndex: 67
			},
			{
				dx: 8,
				dy: -8,
				attributes: 35,
				tileIndex: 71
			},
			{
				dx: 0,
				dy: 8,
				attributes: 35,
				tileIndex: 69
			},
			{
				dx: 8,
				dy: 8,
				attributes: 35,
				tileIndex: 187
			},
			{
				dx: -8,
				dy: 0,
				attributes: 35,
				tileIndex: 65
			},
			{
				dx: 16,
				dy: 0,
				attributes: 35,
				tileIndex: 189
			}
		],
		[{
			dx: 0,
			dy: 0,
			attributes: 35,
			tileIndex: 191
		}, {
			dx: 8,
			dy: 0,
			attributes: 35,
			tileIndex: 197
		}],
		[{
			dx: 0,
			dy: 0,
			attributes: 35,
			tileIndex: 199
		}, {
			dx: 8,
			dy: 0,
			attributes: 35,
			tileIndex: 201
		}]
	];
	life = 20;
	hands = [];
	noHandFlag;
	constructor(t, n = !1) {
		super(), this.sprite.y = t, this.sprite.x = 280, this.noHandFlag = n, this.spriteItems = e.spriteItem[0];
	}
	addHand(e) {
		let t = new be(e);
		return this.hands.push(t), e < 12 ? t.setPos(this.sprite.x + 4, this.sprite.y - 4, 12, !0) : t.setPos(this.sprite.x + 4, this.sprite.y + 12, 12, !0), t;
	}
	onStepFrame(t, n) {
		if (!this.noHandFlag && this.clock & 1) return;
		if (this.sprite.x--, this.sprite.x <= -24) {
			t.remove(this), this.hands.forEach((e) => e.remove(t, !1));
			return;
		}
		this.clock & 2 || (this.sprite.y < n.playerPos.y ? this.sprite.y++ : this.sprite.y--);
		let r = Math.round(Math.atan2(this.sprite.y - n.playerPos.y, n.playerPos.x - this.sprite.x) * 12 / Math.PI), i = (this.clock & 3) != 0, a = this.life <= 10, o = a ? 0 : -4, s = a ? 8 : 12;
		for (let e of this.hands) if (e.dir < 12) {
			let a = e.setPos(this.sprite.x + 4, this.sprite.y + o, r, i);
			a && this.shotMissle(n, t, a);
		} else {
			let a = e.setPos(this.sprite.x + 4, this.sprite.y + s, r, i);
			a && this.shotMissle(n, t, a);
		}
		a ? this.spriteItems = e.spriteItem[this.clock & 8 ? 3 : 2] : this.spriteItems = e.spriteItem[this.clock & 8 ? 1 : 0];
	}
	checkHit(e, t) {
		let n = !1, r = this.sprite.x + 8, i = this.sprite.y + 8, a = r, o = i;
		t.x + t.width < a ? a = t.x + t.width : t.x > a && (a = t.x), t.y + t.height < o ? o = t.y + t.height : t.y > o && (o = t.y);
		let s = this.life <= 10 ? 8 : 16, c = Math.abs(a - r), l = Math.abs(o - i);
		return (c < 8 && l < s || l < 8 && c < s) && (n = !0), n && t.type !== "player" && t.type !== "barrier" && (this.life--, this.life <= 0 && (e.remove(this).addBomb(this.sprite.x, this.sprite.y, "large").addPoint(5e3), this.hands.forEach((t) => t.remove(e, !0)))), n;
	}
	hasShield() {
		return !0;
	}
}, xe = class extends g {
	life = 5;
	move;
	param = {
		move: 20,
		wait: 40
	};
	constructor(e, t) {
		super(), this.sprite.x = 256, this.sprite.y = e, this.move = {
			x: 4096,
			y: e << 4,
			dx: 0,
			dy: 0,
			speed: 0,
			count: 100,
			trace: 4
		}, this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: (t ? 3 : 1) | 32,
			tileIndex: 225
		}, {
			dx: 8,
			dy: 0,
			attributes: (t ? 3 : 1) | 32,
			tileIndex: 227
		}], this.sprite.width = 16, this.sprite.height = 16;
	}
	setup(e) {
		this.move.count -= e.rank * 3, this.param.wait -= e.rank, this.param.move += e.rank >> 1;
	}
	onStepFrame(e, t) {
		if (t.scroll) {
			if (this.sprite.x--, this.move.x -= 16, this.sprite.x <= -8) {
				e.remove(this);
				return;
			}
			if (this.move.count--, this.move.count <= 0) if (this.move.speed === 0) {
				let e = t.playerPos.x - this.sprite.x, n = t.playerPos.y - this.sprite.y;
				this.move.trace > 0 ? this.move.trace-- : (e = -80, n = 0), e += Math.abs(e) / 2;
				let r = Math.sqrt(e * e + n * n) || 1;
				this.move.dx = e / r, this.move.dy = n / r, this.move.count = this.param.move, this.move.speed = Math.max(4, Math.min(10 + t.rank / 2, (r + 8) * 16 / this.move.count));
			} else this.move.speed = 0, this.move.count = this.param.wait;
			else this.move.speed > 4 && this.move.count % 10 == 0 && this.move.speed--;
		}
		this.move.x += this.move.dx * this.move.speed, this.move.y += this.move.dy * this.move.speed, this.sprite.x = Math.round(this.move.x / 16), this.sprite.y = Math.round(this.move.y / 16);
		let n = Math.floor(this.clock / 10) % 8;
		n < 4 ? (this.spriteItems[0].tileIndex = 225 + n * 4, this.spriteItems[1].tileIndex = 227 + n * 4, this.sprite.horizontalFlip = !1) : (this.spriteItems[0].tileIndex = 253 - n * 4, this.spriteItems[1].tileIndex = 255 - n * 4, this.sprite.horizontalFlip = !0);
	}
	onHit(e, t) {
		t.type === "barrier" || t.type === "erase" ? this.life = 0 : t.type !== "player" && this.life--, this.life <= 0 && e.remove(this).addBomb(this.sprite.x, this.sprite.y, "ameba", (this.spriteItems[0].attributes & 3) == 3).addPoint(100);
	}
}, T = class extends g {
	pos;
	constructor(e, t, n) {
		super(), this.sprite.x = e, this.sprite.y = t, this.pos = {
			y: t << 2,
			dy: n
		}, this.spriteItems = [{
			dx: 0,
			dy: 0,
			attributes: 35,
			tileIndex: 189
		}];
	}
	onStepFrame(e, t) {
		if (this.sprite.x -= 4, this.pos.y += this.pos.dy, this.sprite.y = this.pos.y >> 2, this.sprite.x <= 0 || this.sprite.y <= 0 || this.sprite.y >= 204 || t.isBlock(this.sprite.x + 4, this.sprite.y + 4)) {
			e.remove(this);
			return;
		}
	}
	onHit(e, t) {
		t.type !== "player" && e.remove(this).addPoint(100);
	}
}, Se = [
	[
		{
			dx: 0,
			dy: 43,
			attributes: 1,
			tileIndex: 187
		},
		{
			dx: 8,
			dy: 59,
			attributes: 1,
			tileIndex: 219
		},
		{
			dx: 16,
			dy: 67,
			attributes: 1,
			tileIndex: 239
		},
		{
			dx: 24,
			dy: 83,
			attributes: 1,
			tileIndex: 219
		}
	],
	[
		{
			dx: 0,
			dy: 43,
			attributes: 1,
			tileIndex: 251
		},
		{
			dx: 0,
			dy: 59,
			attributes: 1,
			tileIndex: 253
		},
		{
			dx: 0,
			dy: 75,
			attributes: 1,
			tileIndex: 253
		}
	],
	[
		{
			dx: 24,
			dy: 43,
			attributes: 65,
			tileIndex: 187
		},
		{
			dx: 16,
			dy: 59,
			attributes: 65,
			tileIndex: 219
		},
		{
			dx: 8,
			dy: 67,
			attributes: 65,
			tileIndex: 239
		},
		{
			dx: 0,
			dy: 83,
			attributes: 65,
			tileIndex: 219
		}
	],
	[
		{
			dx: 0,
			dy: 155,
			attributes: 129,
			tileIndex: 187
		},
		{
			dx: 8,
			dy: 139,
			attributes: 129,
			tileIndex: 219
		},
		{
			dx: 16,
			dy: 131,
			attributes: 129,
			tileIndex: 239
		},
		{
			dx: 24,
			dy: 115,
			attributes: 129,
			tileIndex: 219
		}
	],
	[
		{
			dx: 0,
			dy: 155,
			attributes: 129,
			tileIndex: 251
		},
		{
			dx: 0,
			dy: 139,
			attributes: 129,
			tileIndex: 253
		},
		{
			dx: 0,
			dy: 123,
			attributes: 129,
			tileIndex: 253
		}
	],
	[
		{
			dx: 24,
			dy: 155,
			attributes: 193,
			tileIndex: 187
		},
		{
			dx: 16,
			dy: 139,
			attributes: 193,
			tileIndex: 219
		},
		{
			dx: 8,
			dy: 131,
			attributes: 193,
			tileIndex: 239
		},
		{
			dx: 0,
			dy: 115,
			attributes: 193,
			tileIndex: 219
		}
	]
], Ce = class e extends g {
	items;
	static counter = null;
	constructor(t) {
		super(), t === 3 ? e.counter = {
			master: this,
			time: 0,
			count: 1
		} : e.counter.count++, this.items = Se[t], this.sprite.x = 256, this.sprite.y = 0, this.sprite.width = 8, this.sprite.height = 8, this.spriteItems = [];
	}
	checkHit(e, t) {
		return !1;
	}
	onStepFrame(t, n) {
		n.scroll && this.sprite.x--, e.counter.master === this && e.counter.time++, (e.counter.time & 31) < 6 ? this.spriteItems = [] : this.spriteItems = this.items, e.counter.time > 1e3 && (e.counter.count--, e.counter.count <= 0 && (e.counter = null), t.remove(this));
	}
}, E = [
	[
		{
			dx: 0,
			dy: 0,
			attributes: 1,
			tileIndex: 98
		},
		{
			dx: 8,
			dy: 0,
			attributes: 1,
			tileIndex: 216
		},
		{
			dx: 16,
			dy: 0,
			attributes: 65,
			tileIndex: 98
		},
		{
			dx: 0,
			dy: 16,
			attributes: 1,
			tileIndex: 46
		},
		{
			dx: 8,
			dy: 16,
			attributes: 1,
			tileIndex: 218
		},
		{
			dx: 16,
			dy: 16,
			attributes: 65,
			tileIndex: 46
		}
	],
	[
		{
			dx: 0,
			dy: 0,
			attributes: 1,
			tileIndex: 135
		},
		{
			dx: 8,
			dy: 0,
			attributes: 1,
			tileIndex: 139
		},
		{
			dx: 16,
			dy: 0,
			attributes: 1,
			tileIndex: 143
		},
		{
			dx: 24,
			dy: 0,
			attributes: 1,
			tileIndex: 147
		},
		{
			dx: 0,
			dy: 16,
			attributes: 1,
			tileIndex: 137
		},
		{
			dx: 8,
			dy: 16,
			attributes: 1,
			tileIndex: 141
		},
		{
			dx: 16,
			dy: 16,
			attributes: 1,
			tileIndex: 145
		},
		{
			dx: 24,
			dy: 16,
			attributes: 1,
			tileIndex: 149
		}
	],
	[
		{
			dx: -8,
			dy: -8,
			attributes: 1,
			tileIndex: 167
		},
		{
			dx: 0,
			dy: -8,
			attributes: 1,
			tileIndex: 171
		},
		{
			dx: 8,
			dy: -8,
			attributes: 1,
			tileIndex: 171
		},
		{
			dx: 16,
			dy: -8,
			attributes: 129,
			tileIndex: 145
		},
		{
			dx: 24,
			dy: -8,
			attributes: 1,
			tileIndex: 159
		},
		{
			dx: 32,
			dy: -8,
			attributes: 1,
			tileIndex: 163
		},
		{
			dx: -8,
			dy: 8,
			attributes: 1,
			tileIndex: 151
		},
		{
			dx: 0,
			dy: 8,
			attributes: 1,
			tileIndex: 141
		},
		{
			dx: 8,
			dy: 8,
			attributes: 129,
			tileIndex: 141
		},
		{
			dx: 16,
			dy: 8,
			attributes: 1,
			tileIndex: 141
		},
		{
			dx: 24,
			dy: 8,
			attributes: 129,
			tileIndex: 141
		},
		{
			dx: 32,
			dy: 8,
			attributes: 1,
			tileIndex: 149
		},
		{
			dx: -8,
			dy: 24,
			attributes: 1,
			tileIndex: 153
		},
		{
			dx: 0,
			dy: 24,
			attributes: 1,
			tileIndex: 157
		},
		{
			dx: 8,
			dy: 24,
			attributes: 1,
			tileIndex: 141
		},
		{
			dx: 16,
			dy: 24,
			attributes: 1,
			tileIndex: 145
		},
		{
			dx: 24,
			dy: 24,
			attributes: 1,
			tileIndex: 149
		},
		{
			dx: 32,
			dy: 24,
			attributes: 129,
			tileIndex: 147
		}
	],
	[
		{
			dx: 0,
			dy: 0,
			attributes: 1,
			tileIndex: 151
		},
		{
			dx: 8,
			dy: 0,
			attributes: 1,
			tileIndex: 155
		},
		{
			dx: 16,
			dy: 0,
			attributes: 1,
			tileIndex: 159
		},
		{
			dx: 24,
			dy: 0,
			attributes: 1,
			tileIndex: 163
		},
		{
			dx: 0,
			dy: 16,
			attributes: 1,
			tileIndex: 153
		},
		{
			dx: 8,
			dy: 16,
			attributes: 1,
			tileIndex: 157
		},
		{
			dx: 16,
			dy: 16,
			attributes: 1,
			tileIndex: 161
		},
		{
			dx: 24,
			dy: 16,
			attributes: 1,
			tileIndex: 165
		}
	],
	[
		{
			dx: 0,
			dy: 0,
			attributes: 1,
			tileIndex: 167
		},
		{
			dx: 8,
			dy: 0,
			attributes: 1,
			tileIndex: 171
		},
		{
			dx: 16,
			dy: 0,
			attributes: 1,
			tileIndex: 175
		},
		{
			dx: 0,
			dy: 16,
			attributes: 1,
			tileIndex: 169
		},
		{
			dx: 8,
			dy: 16,
			attributes: 1,
			tileIndex: 173
		},
		{
			dx: 16,
			dy: 16,
			attributes: 1,
			tileIndex: 177
		}
	],
	[{
		dx: 4,
		dy: 8,
		attributes: 1,
		tileIndex: 179
	}, {
		dx: 12,
		dy: 8,
		attributes: 1,
		tileIndex: 181
	}]
], D = class extends g {
	constructor() {
		super(), this.sprite.x = 116, this.sprite.y = 128, this.spriteItems = [
			{
				dx: 0,
				dy: 0,
				attributes: 2,
				tileIndex: 214
			},
			{
				dx: 8,
				dy: 0,
				attributes: 2,
				tileIndex: 191
			},
			{
				dx: 16,
				dy: 0,
				attributes: 66,
				tileIndex: 214
			},
			{
				dx: 0,
				dy: 16,
				attributes: 2,
				tileIndex: 189
			},
			{
				dx: 8,
				dy: 16,
				attributes: 2,
				tileIndex: 221
			},
			{
				dx: 16,
				dy: 16,
				attributes: 66,
				tileIndex: 189
			}
		];
	}
	onStepFrame(e, t) {
		if (this.clock > 400) {
			let t = Math.floor((this.clock - 400) / 5);
			t < E.length ? this.spriteItems = E[t] : e.remove(this);
		}
	}
}, O = class extends g {
	type;
	constructor(e, t) {
		super(), this.sprite.x = 256, this.sprite.y = e, this.sprite.width = 1, this.sprite.height = 1, this.spriteItems = [], this.type = t;
	}
	onStepFrame(e, t) {
		if (t.scroll && (this.sprite.x--, this.sprite.x <= -8)) {
			e.remove(this);
			return;
		}
		if (this.spriteItems.length < 2 && !t.playerPos.miss) {
			let n = t.playerPos.x < this.sprite.x && t.playerPos.x + 16 > this.sprite.x && t.playerPos.y < this.sprite.y && t.playerPos.y + 16 > this.sprite.y;
			this.type === "+1up" ? t.score.score % 2e3 >= 1e3 && (n = !1) : this.type === "-1up" && t.score.score % 2e3 < 1e3 && (n = !1), n && (this.spriteItems = [{
				dx: -8,
				dy: -4,
				attributes: 33,
				tileIndex: 219
			}, {
				dx: 0,
				dy: -4,
				attributes: 33,
				tileIndex: 221
			}], this.type === "5000" ? e.addPoint(5e3) : (this.spriteItems[0].tileIndex = 99, this.spriteItems[1].tileIndex = 103, t.score.restPlayer++, t.score.score--, e.addPoint(1)));
		}
	}
	checkHit(e, t) {
		return !1;
	}
}, k = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n#\nbb,3f,ddddbbbc\nbd,3f,ddddbdbe\nbf,3f,ddddbfc0\nc1,3f,ddddc1c2\nc3,3f,ddddc3c4\nb1,3f,b1b2dcdc\nb3,3f,b3b4dcdc\nb5,3f,b5b6dcdc\nb7,3f,b7b8dcdc\nb9,3f,b9badcdc\n20,20,20212425\n22,20,22232627\n98,3f,9899dcdc\n9a,3f,9a9bdcdc\nad,3f,adaedcdc\n9c,3f,9c9ddcdc\n8b,3e,008b9192\n8c,3f,8c8d9394\n8e,3f,8e8f8495\n90,3d,90009685\n82,3f,82838687\n84,3f,8485af89\n80,38,00000080\n81,34,00008100\n8a,34,00008a00\nfc,3f,ddddfcfd\nfe,3f,ddddfeff\nf8,30,f8f90000\nfa,31,fafb0000\n7a,3e,007aa6a7\na7,3f,a75adcdc\n61,38,00000061\n7b,3f,7b7ca8a9\n5b,3f,5b5cdcdc\n86,3f,86877273\n7d,3f,7d7eaaab\n5d,3f,5d5edcdc\naf,3f,af896776\n7f,3f,7f33ac84\nd9,3f,d988dcdc\n8A,35,8a003000\n34,3f,3435adae\n5f,3f,5fd1dcdc\n36,3d,3600afb0\nd2,3f,d2d8dcdc\n8O,3e,00808283\n8I,3d,81008485\n9e,3e,009ea6a7\n91,3e,91929899\n9f,3f,9fa0a8a9\n8C,3f,86878c8d\n93,3f,93949a9b\na1,3f,a1a2aaab\n88,3f,88898e8f\n95,3f,8495afae\na3,3f,a3d1ac84\n8^,35,8a009000\n96,3f,96859c9d\na4,3f,5fa4adae\na5,3d,a500afb0\n8B,38,0000008b\nd4,3b,d4d500ce\nd6,3f,d6d7cfd0\nca,3f,cacbc7c8\nc5,32,00c50000\n8F,3f,8e8f8895\nd8,3f,88d8d1d2\ncc,3f,88ccdbc9\nc6,31,c6000000\n9O,3d,90005685\nD9,37,d9c9d300\ncd,31,cd000000\n", A = "[0]\n00,00,3D,00,0E,00,3D,00,0E,3B,00,00,00\n0F,00,0C,00,00,00,0C,00,00,00,00,1E,00\n00,00,0E,00,00,3B,00,00,00,00,00,0D,00\n00,00,00,2F,00,00,00,2F,00,2F,00,00,0E\n00,3B,00,00,3D,00,00,3B,00,00,0E,00,00\n00,00,00,00,0C,2F,00,00,00,00,00,1E,00\n3D,00,0E,00,00,00,0E,00,00,00,00,00,00\n00,00,00,2F,00,00,00,2F,00,00,00,00,0E\n00,00,00,00,3D,00,3D,3B,00,00,3D,00,00\n00,2F,00,00,00,00,0C,00,00,00,0C,1E,00\n0B,00,3D,00,0E,00,0E,00,00,00,1B,0D,00\n00,00,0C,00,00,00,00,2F,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,00,3D,00,00,00,00\n00,2F,00,00,00,00,00,00,0C,00,00,00,0E\n3B,00,00,00,3D,00,0E,00,00,3B,00,3D,00\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n", we = 16, Te = 12, j = {
	NORMAL: 1,
	MISSLE: 2,
	DOUBLE: 4,
	LASER: 8
}, M = {
	Top: 256,
	Left: 128,
	Right: 3712,
	Bottom: 3072
}, N = class {
	sprite;
	flag;
	normal = [];
	missle = [];
	double = [];
	laser = [];
	pushCount = {
		normal: 0,
		missle: 0
	};
	clock;
	hitTest = [];
	hitCallback = {};
	prefix;
	shotInterval;
	constructor(e, t) {
		this.shotInterval = t, this.prefix = e, this.flag = j.NORMAL, this.clock = 0, this.sprite = {
			x: 0,
			y: 0,
			horizontalFlip: !1,
			verticalFlip: !1,
			items: []
		};
	}
	addHitTest(e, t) {
		this.hitTest.push({
			...e,
			id: this.prefix + e.id
		}), this.hitCallback[this.prefix + e.id] = t;
	}
	onHitTest(e, t) {
		return this.hitCallback[e] ? this.hitCallback[e](t) : !1;
	}
	moveStep(e, t) {
		this.hitCallback = {}, this.hitTest = [];
		let n = [];
		this.normal = this.normal.filter((e, t) => (e.x += 7, e.x >= 256 ? !1 : (n.push({
			dx: e.x,
			dy: e.y,
			attributes: 34,
			tileIndex: 107
		}), this.addHitTest({
			x: e.x,
			y: e.y + 2,
			width: 8,
			height: 4,
			id: "n" + t,
			type: "shot"
		}, () => (e.x = 256, !0)), !0))), this.missle = this.missle.filter((t, r) => (e.isBlock(t.x + 4, t.y + 6) ? (t.dir = 0, t.x += 2) : (t.dir = 1, t.x += 1, t.y += 2), t.x >= 256 || t.y >= 208 ? !1 : (t.dir < 0 ? n.push({
			dx: t.x,
			dy: t.y,
			attributes: 162,
			tileIndex: 101
		}) : t.dir > 0 ? n.push({
			dx: t.x,
			dy: t.y,
			attributes: 34,
			tileIndex: 101
		}) : n.push({
			dx: t.x,
			dy: t.y,
			attributes: 34,
			tileIndex: 97
		}), this.addHitTest({
			x: t.x,
			y: t.y,
			width: 8,
			height: 8,
			id: "m" + r,
			type: "missle"
		}, () => (t.x = 256, !0)), !0))), this.double = this.double.filter((e, t) => {
			e.x1 += 7, e.x2 += 5, e.y2 -= 5;
			let r = !1;
			return e.x1 < 256 && (r = !0, n.push({
				dx: e.x1,
				dy: e.y1,
				attributes: 34,
				tileIndex: 107
			}), this.addHitTest({
				x: e.x1,
				y: e.y1 + 2,
				width: 8,
				height: 4,
				id: "d" + t,
				type: "shot"
			}, () => (e.x1 = 256, !0))), e.x2 < 256 && e.y2 > 0 && (r = !0, n.push({
				dx: e.x2,
				dy: e.y2,
				attributes: 34,
				tileIndex: 115
			}), this.addHitTest({
				x: e.x2,
				y: e.y2,
				width: 8,
				height: 8,
				id: "du" + t,
				type: "shot"
			}, () => (e.x2 = 256, !0))), r;
		}), this.laser = this.laser.filter((n, r) => {
			n.dx += 8;
			let i = t.x + n.dx, a = Math.max(t.x + 8, i - we);
			return a >= 256 ? !1 : (e.addLaserDraw({
				y: t.y + 1,
				lines: [{
					sx: a,
					ex: i
				}]
			}), this.addHitTest({
				x: a,
				y: t.y + 2,
				width: i - a,
				height: 4,
				id: "l" + r,
				block: {
					x: i - 4,
					y: t.y + 4
				},
				type: "laser"
			}, (e) => {
				if (e) {
					if (e.hasShield()) return n.dx = 272, !0;
				} else return n.dx = 272, !0;
				return !1;
			}), !0);
		}), this.sprite.items = n.map((e, t) => n[(t + this.clock) % n.length]);
	}
	step(e, t, n) {
		this.clock++, t || (this.pushCount = {
			normal: 0,
			missle: 0
		}), t && (this.flag & j.NORMAL && ((this.pushCount.normal === 0 || this.pushCount.normal > this.shotInterval.shot) && this.normal.length < 2 && (this.normal.push({
			x: n.x,
			y: n.y
		}), this.pushCount.normal = 0), this.pushCount.normal++), this.flag & j.MISSLE && ((this.pushCount.missle === 0 || this.pushCount.missle > this.shotInterval.missle) && this.missle.length < 1 && (this.missle.push({
			x: n.x + 8,
			y: n.y,
			dir: 1
		}), this.pushCount.missle = 0), this.pushCount.missle++), this.flag & j.DOUBLE && ((this.pushCount.normal === 0 || this.pushCount.normal > this.shotInterval.shot) && this.double.length < 2 && (this.double.push({
			x1: n.x,
			y1: n.y,
			x2: n.x,
			y2: n.y
		}), this.pushCount.normal = 0), this.pushCount.normal++), this.flag & j.LASER && (this.laser.length === 0 || this.laser[0].dx >= 32) && (this.pushCount.normal < Te ? (this.laser = [{ dx: 16 }, ...this.laser], this.pushCount.normal++) : this.pushCount.normal > 36 ? this.pushCount.normal = 0 : this.pushCount.normal++)), this.moveStep(e, n);
	}
}, P = class {
	trace;
	child;
	limit;
	constructor(e) {
		this.trace = [], this.child = null, this.limit = e;
	}
	add(e, t) {
		this.trace.push({
			x: e,
			y: t
		}), this.trace.length > this.limit && (this.child && this.child.add(this.trace[0].x, this.trace[0].y), this.trace.splice(0, 1));
	}
	addChild(e) {
		this.child = e, this.trace.length > 0 && e.add(this.trace[0].x, this.trace[0].y);
	}
	set(e) {
		this.trace.length > 0 && (e.x = this.trace[this.trace.length - 1].x, e.y = this.trace[this.trace.length - 1].y);
	}
}, Ee = class {
	trace;
	position;
	sprite;
	missle;
	clock;
	parent;
	shotInterval;
	constructor(e, t) {
		this.position = [], this.shotInterval = t, this.parent = e, this.missle = [], this.trace = [], this.clock = 0, this.sprite = {
			x: 0,
			y: 0,
			horizontalFlip: !1,
			verticalFlip: !1,
			items: []
		};
	}
	addOption(e) {
		if (this.trace.length >= 4) return;
		let t = new P(12);
		this.trace.length > 0 ? this.trace[this.trace.length - 1].addChild(t) : this.parent.addChild(t);
		let n = {
			x: 0,
			y: 0
		};
		t.set(n), this.position.push(n), this.trace.push(t), this.missle.push(new N("option" + this.missle.length + "_", this.shotInterval)), e.push(this.missle[this.missle.length - 1].sprite);
	}
	step(e, t) {
		this.clock++;
		let n = this.clock & 8 ? 91 : 89;
		this.sprite.items = [];
		for (let n = 0; n < this.trace.length; n++) this.trace[n].set(this.position[n]), this.missle[n].step(e, t, {
			x: this.position[n].x,
			y: this.position[n].y + 5
		});
		let r = [], i = [];
		for (let e = 0; e < this.trace.length; e++) {
			let t = (e + this.clock) % this.trace.length;
			r.push({
				attributes: 35,
				tileIndex: n,
				dx: this.position[t].x,
				dy: this.position[t].y
			}), i.push({
				attributes: 99,
				tileIndex: n,
				dx: this.position[t].x + 8,
				dy: this.position[t].y
			});
		}
		this.clock & 1 ? this.sprite.items = [...r, ...i] : this.sprite.items = [...i, ...r];
	}
}, F = class {
	sprite;
	missle;
	trace;
	options;
	position = {
		x: 1152,
		y: 1536,
		speed: 16
	};
	powerLevel = 0;
	barrierCount = 0;
	missCount = 0;
	stepCount = 0;
	shotInterval;
	constructor(e = !1) {
		this.shotInterval = {
			shot: 30,
			missle: 40
		}, this.sprite = {
			x: this.position.x >> 4,
			y: this.position.y >> 4,
			horizontalFlip: !1,
			verticalFlip: !1,
			items: s
		}, this.missle = new N("player_", this.shotInterval), this.trace = new P(12), this.options = new Ee(this.trace, this.shotInterval), e && (this.powerLevel = 1);
	}
	initSprite(e) {
		e.push(this.sprite, this.missle.sprite, this.options.sprite, ...this.options.missle.map((e) => e.sprite));
	}
	fullPower(e) {
		for (this.trace.add(this.sprite.x, this.sprite.y), this.barrierCount = 5, this.missle.flag |= j.MISSLE; this.options.trace.length < 2;) this.options.addOption(e);
		this.position.speed == 16 && (this.position.speed += 8), this.options.missle.forEach((e) => e.flag = this.missle.flag);
	}
	powerUp(e) {
		if (this.getCupsuleFlag() & 1 << this.powerLevel - 1) {
			switch (this.powerLevel) {
				case 1:
					this.position.speed += 8;
					break;
				case 2:
					this.missle.flag |= j.MISSLE;
					break;
				case 3:
					this.missle.flag |= j.DOUBLE, this.missle.flag &= ~(j.NORMAL | j.LASER);
					break;
				case 4:
					this.missle.flag &= ~(j.NORMAL | j.DOUBLE), this.missle.flag |= j.LASER;
					break;
				case 5:
					this.options.addOption(e);
					break;
				case 6:
					this.barrierCount = 5;
					break;
			}
			this.options.missle.forEach((e) => e.flag = this.missle.flag), this.powerLevel = 0;
		}
	}
	stepFrame(t, n, r) {
		if (this.stepCount++, this.missCount > 0) {
			this.missCount++, this.missle.step(t, !1, {
				x: this.sprite.x,
				y: this.sprite.y + 5
			}), this.options.step(t, !1);
			let e = [...this.missle.hitTest];
			return this.options.missle.forEach((t) => e.push(...t.hitTest)), e;
		}
		let i = !1, a = this.position.speed;
		this.powerLevel > 0 && n.isPush(e.B) && this.powerUp(r), n.isDown(e.DOWN) ? (this.sprite.items = l, this.position.y < M.Bottom && (this.position.y += a, this.position.y > M.Bottom && (this.position.y = M.Bottom)), i = !0) : n.isDown(e.UP) ? (this.sprite.items = c, this.position.y > M.Top && (this.position.y -= a, this.position.y < M.Top && (this.position.y = M.Top)), i = !0) : this.sprite.items = s, n.isDown(e.LEFT) ? (this.position.x > M.Left && (this.position.x -= a, this.position.x < M.Left && (this.position.x = M.Left)), i = !0) : n.isDown(e.RIGHT) && (this.position.x < M.Right && (this.position.x += a, this.position.x > M.Right && (this.position.x = M.Right)), i = !0), this.sprite.x = this.position.x >> 4, this.sprite.y = this.position.y >> 4, i && this.trace.add(this.sprite.x, this.sprite.y), this.missle.step(t, n.isDown(e.A) > 0, {
			x: this.sprite.x,
			y: this.sprite.y + 5
		}), this.options.step(t, n.isDown(e.A) > 0);
		let o = [...this.missle.hitTest];
		return this.options.missle.forEach((e) => o.push(...e.hitTest)), o.push({
			x: this.sprite.x + 4,
			y: this.sprite.y + 6,
			width: 12,
			height: 6,
			id: "player",
			type: this.barrierCount > 0 ? "barrier" : "player"
		}), o;
	}
	onGetCupsule(e) {
		this.powerLevel++, this.powerLevel > 6 && (this.powerLevel = 1, Math.floor(e / 1e3) % 10 == 0 && (this.shotInterval.shot = 4, this.shotInterval.missle = 4));
	}
	onHitTest(e, t) {
		if (e.type === "erase") return !1;
		if (e.type === "barrier") return this.barrierCount--, this.barrierCount === 0 && (e.type = "player"), !1;
		if (e.type === "player") return this.missCount = 1, !0;
		if (e.id.startsWith(this.missle.prefix)) return this.missle.onHitTest(e.id, t);
		for (let n of this.options.missle) if (e.id.startsWith(n.prefix)) return n.onHitTest(e.id, t);
		return !1;
	}
	getCupsuleFlag() {
		let e = 15;
		return this.missle.flag & j.MISSLE && (e &= -3), this.missle.flag & j.DOUBLE && (e &= -5), this.missle.flag & j.LASER && (e &= -9), this.options.trace.length < 4 && (e |= 16), this.barrierCount === 0 && (e |= 32), e;
	}
	getPowerRank() {
		let e = this.options.trace.length * 2;
		return this.missle.flag & j.MISSLE && (e += 2), this.missle.flag & j.LASER && (e += 4), this.barrierCount > 0 && (e += 4), this.options.trace.length >= 4 && (e += 2), e;
	}
	setPos(e, t) {
		this.sprite.x = e, this.sprite.y = t, this.position.x = e << 4, this.position.y = t << 4;
	}
}, I = [
	[{
		dx: 0,
		dy: 0,
		attributes: 3,
		tileIndex: 1
	}],
	[{
		dx: 0,
		dy: 0,
		attributes: 0,
		tileIndex: 202
	}],
	[{
		dx: 0,
		dy: 0,
		attributes: 0,
		tileIndex: 200
	}],
	[
		{
			dx: -4,
			dy: 0,
			attributes: 0,
			tileIndex: 42
		},
		{
			dx: 4,
			dy: 0,
			attributes: 0,
			tileIndex: 44
		},
		{
			dx: 6,
			dy: 12,
			attributes: 1,
			tileIndex: 40
		}
	],
	[
		{
			dx: -4,
			dy: 0,
			attributes: 0,
			tileIndex: 36
		},
		{
			dx: 4,
			dy: 0,
			attributes: 0,
			tileIndex: 38
		},
		{
			dx: 11,
			dy: 13,
			attributes: 1,
			tileIndex: 40
		}
	],
	[
		{
			dx: -4,
			dy: 0,
			attributes: 0,
			tileIndex: 26
		},
		{
			dx: 4,
			dy: 4,
			attributes: 0,
			tileIndex: 84
		},
		{
			dx: 12,
			dy: 0,
			attributes: 0,
			tileIndex: 86
		},
		{
			dx: 18,
			dy: 13,
			attributes: 1,
			tileIndex: 24
		}
	],
	[
		{
			dx: -4,
			dy: 0,
			attributes: 0,
			tileIndex: 100
		},
		{
			dx: 4,
			dy: 5,
			attributes: 0,
			tileIndex: 18
		},
		{
			dx: 12,
			dy: 4,
			attributes: 0,
			tileIndex: 20
		},
		{
			dx: 15,
			dy: 0,
			attributes: 2,
			tileIndex: 22
		},
		{
			dx: 21,
			dy: 8,
			attributes: 1,
			tileIndex: 24
		}
	],
	[
		{
			dx: -8,
			dy: 0,
			attributes: 0,
			tileIndex: 72
		},
		{
			dx: 0,
			dy: 4,
			attributes: 0,
			tileIndex: 74
		},
		{
			dx: 8,
			dy: 0,
			attributes: 0,
			tileIndex: 76
		},
		{
			dx: 8,
			dy: 16,
			attributes: 0,
			tileIndex: 78
		},
		{
			dx: 16,
			dy: -8,
			attributes: 0,
			tileIndex: 64
		},
		{
			dx: 16,
			dy: 8,
			attributes: 0,
			tileIndex: 66
		},
		{
			dx: 24,
			dy: 8,
			attributes: 1,
			tileIndex: 68
		},
		{
			dx: 32,
			dy: 8,
			attributes: 1,
			tileIndex: 70
		}
	]
], L = [
	{
		x: 165,
		y: 136,
		items: I[0]
	},
	{
		x: 166,
		y: 136,
		items: I[0]
	},
	{
		x: 167,
		y: 136,
		items: I[0]
	},
	{
		x: 168,
		y: 136,
		items: I[0]
	},
	{
		x: 169,
		y: 136,
		items: I[0]
	},
	{
		x: 170,
		y: 136,
		items: I[0]
	},
	{
		x: 172,
		y: 136,
		items: I[0]
	},
	{
		x: 174,
		y: 136,
		items: I[0]
	},
	{
		x: 177,
		y: 135,
		items: I[0]
	},
	{
		x: 180,
		y: 134,
		items: I[0]
	},
	{
		x: 182,
		y: 131,
		items: I[1]
	},
	{
		x: 182,
		y: 127,
		items: I[1]
	},
	{
		x: 182,
		y: 123,
		items: I[2]
	},
	{
		x: 180,
		y: 117,
		items: I[2]
	},
	{
		x: 178,
		y: 111,
		items: I[3]
	},
	{
		x: 170,
		y: 106,
		items: I[3]
	},
	{
		x: 161,
		y: 106,
		items: I[4]
	},
	{
		x: 151,
		y: 97,
		items: I[4]
	},
	{
		x: 139,
		y: 92,
		items: I[5]
	},
	{
		x: 125,
		y: 87,
		items: I[5]
	},
	{
		x: 109,
		y: 82,
		items: I[6]
	},
	{
		x: 93,
		y: 78,
		items: I[6]
	},
	{
		x: 76,
		y: 73,
		items: I[6]
	},
	{
		x: 57,
		y: 69,
		items: I[7]
	},
	{
		x: 34,
		y: 65,
		items: I[7]
	},
	{
		x: 8,
		y: 62,
		items: I[7]
	},
	{
		x: -24,
		y: 58,
		items: I[7]
	}
], De = class extends F {
	count = -120;
	constructor(e) {
		super(e), this.sprite.items = [];
	}
	stepFrame(e, t, n) {
		if (this.count++, this.count >= 0) {
			let e = Math.floor(this.count / 6);
			if (e < L.length - 1) {
				let t = 0, n = 0, r = L[e], i = L[e + 1], a = i.x - r.x, o = i.y - r.y, s = Math.abs(a), c = Math.abs(o);
				e > 0 && (t = Math.abs(r.x - L[e - 1].x), n = Math.abs(r.y - L[e - 1].y));
				let l = this.count % 6, u = (t * l + (s - t) * l * l / 12) / Math.max(1, t * 6 + (s - t) * 3), d = (n * l + (c - n) * l * l / 12) / Math.max(1, n * 6 + (c - n) * 3);
				this.sprite.x = Math.round((i.x - r.x) * u) + r.x, this.sprite.y = Math.round((i.y - r.y) * d) + r.y, this.sprite.items = r.items;
			} else this.sprite.items = [];
		}
		return [];
	}
}, Oe = {
	speed: [
		9,
		10,
		11,
		12
	],
	missle: [
		13,
		14,
		15,
		16
	],
	double: [
		17,
		18,
		19,
		20
	],
	laser: [
		21,
		22,
		23,
		24
	],
	option: [
		25,
		26,
		27,
		28
	],
	shield: [
		29,
		98,
		99,
		31
	],
	space: [
		29,
		30,
		30,
		31
	]
}, ke = class t {
	player;
	spriteGroup = [];
	event;
	enemy;
	cupsule;
	bomber;
	pauseFlag;
	stageData;
	secret;
	constructor(e, t, n, r = 0) {
		this.player = t, this.stageData = n, e.contFlag = !1, this.event = new Ae(e, n, r), this.enemy = new ie(n.brokenList), this.cupsule = new ee(), this.bomber = new ne(), this.pauseFlag = !1, this.secret = [], this.player.setPos(this.event.context.playerPos.x, this.event.context.playerPos.y);
	}
	onEnter(e, t) {
		e.ppu.setControllData({
			bgEnabled: !0,
			spriteEnabled: !0,
			nameTableIndex: 0
		});
		for (let t = 0; t < 3; t++) {
			let t = e.ppu.getNameTable(0);
			for (let e = 0; e < 1008; e++) t.write(e, 0);
		}
		for (let t = 0; t < 64; t++) e.ppu.setSpriteData({
			index: t,
			y: 239
		});
		this.spriteGroup = [
			this.cupsule.sprite,
			this.bomber.sprite,
			this.enemy.missle.sprite
		], this.player.initSprite(this.spriteGroup), e.ppu.getPalette().writeBytes(0, new Uint8Array(this.stageData.palette)), e.setHBlankListener((e, t) => {
			if (e === 211) r[1].set(0), t.setControllData({ nameTableIndex: 0 }), t.setScroll(0, 12);
			else if (this.event.context.frameChange.length > 0 && this.event.context.frameChange[0].line === e) {
				let e = this.event.context.frameChange[0];
				t.setControllData({ nameTableIndex: e.nameIndex }), t.setScroll(e.x, e.y), this.event.context.frameChange.splice(0, 1);
			}
		});
		let n = e.ppu.getNameTable(0);
		this.drawPower(n, 0, "speed", !1), this.drawPower(n, 1, "missle", !1), this.drawPower(n, 2, "double", !1), this.drawPower(n, 3, "laser", !1), this.drawPower(n, 4, "option", !1), this.drawPower(n, 5, "shield", !1), this.drawScore(n);
	}
	drawPower(e, t, n, r) {
		e.print(4 + t * 4, 28, Oe[n]), e.setColor(4 + t * 4, 28, +!!r), e.setColor(6 + t * 4, 28, +!!r);
	}
	drawGameover(e) {
		e.print(4, 28, a(f, "     1P  GAME OVER      "));
	}
	drawScore(e) {
		let t = new String(this.event.context.score.restPlayer).padEnd(2, " ");
		this.event.context.score.restPlayer === 0 && (t = "  ");
		let n = "   @ " + t + " 1P " + new String(this.event.context.score.score).padStart(7, "0") + "  HI " + new String(this.event.context.score.hiScore).padStart(7, "0") + "  ";
		e.print(0, 29, a(f, n));
	}
	saveData(e, t) {
		e.getSaveData("data").then((n) => {
			n ||= {
				clearCount: 0,
				hiScore: 0
			}, n.hiScore = this.event.context.score.hiScore, Me(n.clearCount % 6), t && n.clearCount++, e.setSaveData("data", n).then();
		});
	}
	onUpdate(n, r) {
		if (r < 8) return;
		let i = this.player.stepCount / 1e3 + (this.stageData.stageNum - 1) * 3 + this.player.getPowerRank();
		this.event.context.rank = Math.min(15, Math.floor(i / 2));
		let a = n.getPad(0), s = 0;
		if (this.enemy.plusPoint = 0, !this.pauseFlag) {
			if (this.player.missCount >= 200) {
				if (this.event.context.score.restPlayer > 0) {
					this.event.context.score.restPlayer--, this.saveData(n.util, !1), n.moveMode(new t(this.event.context.score, new F(this.player.powerLevel > 0), this.stageData, this.event.context.progress));
					return;
				} else if (this.player.missCount > 500) {
					this.saveData(n.util, !1), this.event.context.score.contFlag ? n.moveMode(new t({
						score: 0,
						contFlag: !1,
						restFullPower: 1,
						restPlayer: 3,
						hiScore: this.event.context.score.hiScore,
						next1Up: 1e5
					}, new F(), this.stageData, 0)) : n.moveMode(new B(this.event.context.score.hiScore));
					return;
				}
				this.event.context.scroll = !0;
			}
			let e = this.event.stepFrame(n.ppu, this.player, this.enemy), i = this.player.stepFrame(this.event.context, a, this.spriteGroup);
			this.event.context.playerPos = {
				x: this.player.sprite.x,
				y: this.player.sprite.y,
				miss: this.player.missCount > 0
			};
			let o = i[i.length - 1];
			this.cupsule.stepFrame(this.event.context, o, (e) => {
				e ? i.splice(0, 0, {
					id: "erase",
					x: 0,
					y: 0,
					width: 256,
					height: 240,
					type: "erase"
				}) : (this.player.onGetCupsule(this.event.context.score.score), s += 500);
			});
			let c = this.enemy.stepFrame(this.event.context, this.spriteGroup, i, (e, t) => this.player.onHitTest(e, t));
			if (this.player.missCount === 1) {
				let e = this.spriteGroup.indexOf(this.player.sprite);
				e >= 0 && (this.spriteGroup.splice(e, 1), this.bomber.addBomb(this.player.sprite.x, this.player.sprite.y, "player", !1));
			}
			if (this.enemy.cupsules.forEach((e) => this.cupsule.addCupsule(e.x, e.y)), this.enemy.bombers.forEach((e) => this.bomber.addBomb(e.x, e.y, e.type, e.cupsule)), this.bomber.stepFrame(this.event.context, o, ({ x: e, y: t }) => {
				this.cupsule.addCupsule(e, t);
			}), this.player.barrierCount > 0) {
				let e = 183 + ((r & 4) >> 1) + (r & 8 ? 10 : 0);
				this.cupsule.sprite.items.splice(0, 0, {
					dx: this.player.sprite.x + 24,
					dy: this.player.sprite.y,
					attributes: this.player.barrierCount === 1 ? 0 : 1,
					tileIndex: e
				});
			}
			if (!e && !c && this.player.missCount === 0) {
				if (this.stageData.stageNum === 7) {
					this.saveData(n.util, !1), n.moveMode(new t(this.event.context.score, new De(this.player.powerLevel > 0), K[K.length - 1], 0));
					return;
				} else if (this.stageData.stageNum === 99) {
					this.saveData(n.util, !0), n.moveMode(new t(this.event.context.score, new F(this.player.powerLevel > 0), K[0], 0));
					return;
				}
				this.saveData(n.util, !0);
				let e = K.findIndex((e) => e.stageNum === this.stageData.stageNum);
				this.stageData = K[(e + 1) % K.length], this.event.nextStage(this.stageData), n.ppu.getPalette().writeBytes(0, new Uint8Array(this.stageData.palette)), this.enemy.brokenList = this.stageData.brokenList, this.event.stepFrame(n.ppu, this.player, this.enemy);
			}
		}
		s += this.enemy.plusPoint, o(n.ppu, this.spriteGroup), this.spriteGroup = [...this.spriteGroup.slice(1), this.spriteGroup[0]];
		let c = [
			"speed",
			"missle",
			"double",
			"laser",
			"option",
			"shield"
		], l = this.player.getCupsuleFlag(), u = n.ppu.getNameTable(0);
		for (let e = 0; e < 32; e += 2) u.setColor(e, 29, 0);
		if (this.player.missCount <= 200) for (let e = 0; e < c.length; e++) this.drawPower(u, e, l & 1 << e ? c[e] : "space", this.player.powerLevel === e + 1);
		else this.drawGameover(u);
		if (this.event.context.draw(n.ppu), this.pauseFlag) {
			let t = a.isPush(255);
			t && (t & e.START ? this.pauseFlag = !1 : this.secret.length > 0 && (t === this.secret[0] ? (this.secret.splice(0, 1), this.secret.length === 0 && (this.player.missCount > 0 ? this.event.context.score.contFlag = !0 : (this.event.context.score.restFullPower--, this.player.fullPower(this.spriteGroup)))) : this.secret = []));
			return;
		}
		s > 0 && (this.event.context.score.score += s, this.event.context.score.score >= this.event.context.score.next1Up && (this.event.context.score.restPlayer++, this.event.context.score.next1Up += 1e5), this.event.context.score.score > this.event.context.score.hiScore && (this.event.context.score.hiScore = this.event.context.score.score), this.drawScore(n.ppu.getNameTable(0))), a.isPush(e.START) && (this.pauseFlag = !0, this.player.missCount > 0 ? this.secret = [
			e.DOWN,
			e.UP,
			e.B,
			e.A,
			e.B,
			e.A,
			e.B,
			e.A,
			e.B,
			e.A
		] : this.event.context.score.restFullPower > 0 && (this.secret = [
			e.UP,
			e.UP,
			e.DOWN,
			e.DOWN,
			e.LEFT,
			e.RIGHT,
			e.LEFT,
			e.RIGHT,
			e.B,
			e.A
		]));
	}
}, R = [
	[
		128,
		129,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		130,
		131,
		132
	],
	[
		133,
		134,
		135,
		136,
		137,
		138,
		138,
		138,
		139,
		140,
		141,
		142,
		143,
		144,
		145,
		146,
		147,
		148,
		149,
		150,
		138,
		138,
		138,
		151,
		136,
		152,
		153,
		154
	],
	[
		187,
		134,
		135,
		136,
		156,
		157,
		158,
		159,
		160,
		161,
		162,
		163,
		164,
		165,
		166,
		167,
		168,
		169,
		170,
		171,
		172,
		156,
		136,
		152,
		153,
		155
	],
	[
		187,
		134,
		135,
		136,
		173,
		174,
		175,
		176,
		177,
		178,
		179,
		180,
		181,
		182,
		182,
		183,
		175,
		184,
		185,
		186,
		136,
		152,
		153,
		155
	],
	[
		187,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		188,
		155
	]
], z = {
	...i(0, " GAMEOVRLYSCTDKNHI"),
	...i(28, "UW'X"),
	...i(48, "0123456789"),
	"@": 97,
	P: 102,
	Z: 190,
	"!": 191,
	B: 198
}, B = class {
	scrollX = 255;
	startCount = 0;
	hiScore = 0;
	start = {
		stage: 0,
		progress: 0
	};
	constructor(e) {
		this.hiScore = e || 5e4;
	}
	onEnter(e, t) {
		this.scrollX = 255, r[3].set(0), e.ppu.setControllData({
			bgEnabled: !0,
			spriteEnabled: !0,
			nameTableIndex: 0
		}), o(e.ppu, []), e.ppu.setScroll(this.scrollX, 0);
		for (let t = 0; t < 2; t++) {
			let n = e.ppu.getNameTable(t);
			for (let e = 0; e < 1024; e++) n.write(e, 0);
		}
		let n = e.ppu.getNameTable(0);
		n.print(12, 4, ["ÀÁ\0\0\0\0À", "ÐÑÒÓÐÑÒÓ"]), n.setColor(16, 4, 1).setColor(18, 4, 1);
		for (let e = 0; e < R.length; e++) {
			let t = R[e];
			n.print(e + 1, e + 8, t);
			for (let r = 0; r < t.length; r++) n.setColor(e + 1 + r, e + 8, 3);
		}
		let i = "HI " + new String(this.hiScore).padStart(7, "0");
		for (let e = 11; e < 22; e += 2) n.setColor(e, 17, 3);
		n.print(11, 17, a(z, i)), n.print(9, 15, a(z, "@ KONAMI 1986")), n.print(10, 20, a(z, "PLAY. SELECT")), n.print(13, 22, a(z, "1 PLAYER")), this.drawPlayer2(n, "2 PLAYER"), e.ppu.getPalette().writeBytes(0, new Uint8Array([
			15,
			48,
			48,
			15,
			15,
			15,
			48,
			48,
			15,
			38,
			6,
			28,
			15,
			53,
			22,
			28,
			15,
			12,
			38,
			48,
			15,
			12,
			44,
			48,
			15,
			18,
			38,
			48,
			15,
			6,
			15,
			48
		]));
	}
	drawPlayer2(e, t) {
		e.print(13, 24, a(z, t));
	}
	onUpdate(t, n) {
		let r = t.getPad(0);
		if (this.scrollX > 0) {
			this.scrollX -= 2, (r.isPush(e.START) || this.scrollX <= 0) && (this.scrollX = 0, o(t.ppu, [{
				x: 72,
				y: 174,
				horizontalFlip: !1,
				verticalFlip: !1,
				items: s
			}])), t.ppu.setScroll(this.scrollX, 0);
			return;
		}
		if (this.startCount > 0) {
			if (this.startCount & 7 || t.ppu.getNameTable(0).print(13, 22, a(z, this.startCount & 8 ? "        " : "1 PLAYER")), this.startCount--, this.startCount === 0) {
				let n = 3, i = 1;
				r.isDown(e.B) && (i = 99), r.isDown(e.A) && (n = 50), t.moveMode(new ke({
					score: 0,
					hiScore: this.hiScore,
					restPlayer: n,
					restFullPower: i,
					contFlag: !1,
					next1Up: 1e5
				}, new F(), K[this.start.stage], this.start.progress * 512));
				return;
			}
		} else r.isDown(e.SELECT) ? (r.isPush(e.RIGHT) ? this.start.progress = (this.start.progress + 1) % 5 : r.isPush(e.LEFT) && (this.start.progress = (this.start.progress + 4) % 5), r.isPush(e.UP) ? this.start.stage = (this.start.stage + 1) % 7 : r.isPush(e.DOWN) && (this.start.stage = (this.start.stage + 6) % 7), this.drawPlayer2(t.ppu.getNameTable(0), "STAGE " + (this.start.stage + 1) + this.start.progress)) : (this.drawPlayer2(t.ppu.getNameTable(0), "2 PLAYER"), this.start.stage = 0, this.start.progress = 0);
		r.isPush(e.START) && (this.startCount = 72);
	}
};
//#endregion
//#region roms/gradius/event.ts
function V(e) {
	let t = [];
	for (let n of e.split("\n")) {
		if (n.startsWith("#")) continue;
		let e = n.split(",");
		if (e.length < 2) continue;
		let r = !1;
		e[1].startsWith("*") && (r = !0, e[1] = e[1].substring(1));
		let i = {
			name: e[1],
			progress: parseInt(e[0]),
			params: {},
			wait: r
		};
		e[0].startsWith("+") && t.length > 0 && (i.progress += t[t.length - 1].progress);
		for (let t = 2; t < e.length; t++) {
			let r = e[t].indexOf("=");
			if (r > 0) i.params[e[t].substring(0, r)] = parseInt(e[t].substring(r + 1));
			else {
				let r = parseInt(e[t]);
				isNaN(r) ? console.error("event error:", e[t], n) : i.params[t - 2] = r;
			}
		}
		t.push(i);
	}
	return t.sort((e, t) => e.progress - t.progress), t;
}
var H = {};
function U(e, t) {
	H[e] = t;
}
var Ae = class e {
	context;
	stockEvent = [];
	eventList;
	stageBlock;
	nextBlock;
	static spaceMap = m(A, p(k))[0];
	constructor(e, t, n) {
		this.context = new u(e);
		let r = t.checkPoint[0];
		t.checkPoint.forEach((e) => {
			e.progress <= n && (r = e);
		}), n < 0 && (r.progress = t.eventList[t.eventList.length - 1].progress), this.eventList = t.eventList.filter((e) => e.progress >= r.progress).sort((e, t) => e.progress - t.progress), this.stageBlock = t.blockList, this.context.progress = r.progress, this.context.chrRomIndex = r.romIndex, r.x && (this.context.playerPos.x = r.x), r.y && (this.context.playerPos.y = r.y), this.nextBlock = 0;
	}
	nextStage(e) {
		let t = this.context.progress & 511;
		t > 0 && (t -= 512), this.context = new u(this.context), this.eventList = [...e.eventList], this.stageBlock = e.blockList, this.context.chrRomIndex = e.checkPoint[0].romIndex, this.nextBlock = 0, this.context.progress = t;
	}
	drawBlock(e, t, n) {
		let r = e.getNameTable((t & 16) >> 4), i = (t & 15) * 2, a = this.context.blockFlags[t % 32], o = "", s = "";
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			t && (r.print(i, e * 2 + 2, t.data).setColor(i, 2 + e * 2, t.palette), a[e] = t.flag | t.palette << 4, o += t.data[0][0] + t.data[1][0], s += t.data[0][1] + t.data[1][1]);
		}
		this.context.bgText[(t & 31) * 2] = o, this.context.bgText[(t & 31) * 2 + 1] = s;
	}
	getStageBlock(t) {
		let n = e.spaceMap.data[t % e.spaceMap.data.length];
		for (let e of this.stageBlock) {
			if (e.start > t) break;
			let r = (t - e.start) % e.data.length;
			n = e.data[r];
		}
		return n;
	}
	stepFrame(e, t, n) {
		let r = this.context.progress >> 4;
		for (let t = 0; t < 20; t++) r >= this.nextBlock && (this.drawBlock(e, r, this.getStageBlock(r)), this.nextBlock = r + 1), r++;
		this.context.laserDraw = [];
		let i = !0;
		if (this.stockEvent = this.stockEvent.filter((e) => {
			let r = e.current.execute(this.context, t, n);
			return e.wait && (i = !1), r;
		}), i) for (this.eventList.length === 0 || this.eventList[0].progress > this.context.progress ? this.context.step() : this.context.scroll = !1; this.eventList.length > 0 && !(this.eventList[0].progress > this.context.progress);) {
			let e = this.eventList.splice(0, 1)[0], r = H[e.name];
			if (r) {
				let i = r(e.params);
				if (i && i.execute(this.context, t, n) && (this.stockEvent.push({
					current: i,
					wait: e.wait
				}), e.wait)) break;
			} else console.error("Unknown Event Name", e.name);
		}
		else this.context.scroll = !1;
		return this.eventList.length > 0 || this.stockEvent.length > 0;
	}
};
function W(e, t, n) {
	let r = 0, i = e.count;
	return { execute(a, o, s) {
		return r > 0 ? (r--, !0) : (s.entry(n(e, i)), i--, r = t, i > 0);
	} };
}
U("fan", ({ y: e, count: t }) => W({ count: t || 4 }, 11, (t) => new y(256, e, t))), U("ruguru", ({ y: e }) => ({ execute: (t, n, r) => (r.entry(new ae(256, e)), !1) })), U("garun", ({ x: e, y: t, pow: n }) => ({ execute: (r, i, a) => (a.entry(new oe(!!n, e || 256, t)), !1) })), U("dee", ({ y: e, rev: t, pow: n }) => ({ execute: (r, i, a) => (a.entry(new se(e, !!t, !!n)), !1) })), U("ducker", ({ y: e, rev: t, pow: n }) => ({ execute: (r, i, a) => (a.entry(new ce(e, !!t, !!n)), !1) })), U("jumper", ({ y: e, pow: t }) => ({ execute: (n, r, i) => (i.entry(new le(e, !!t)), !1) })), U("dagum", ({ y: e, rev: t }) => ({ execute: (n, r, i) => (i.entry(new ue(e, !!t)), !1) })), U("wait", ({ count: e, enemy: t }) => ({ execute(n, r, i) {
	return e--, t && i.hasEnemy() ? !0 : e > 0;
} })), U("volcano", ({ x: e, y: t, rev: n, count: r }) => ({ execute: (i, a, o) => (o.entry(new pe(e, t, r, !!n)), !1) })), U("bigcore", () => {
	let e = new v(), t = !0;
	return { execute: (n, r, i) => (t &&= (n.chrRomIndex = 2, i.entry(e), !1), e.isAlive()) };
}), U("zabu", ({ x: e, count: t }) => {
	let n = [], r = 104 - (t - 1 << 4);
	for (let e = 0; e < t; e++) n.push(r + e * 32);
	let i = 0;
	return { execute(t, r, a) {
		return i % 3 == 0 && (a.entry(new x(e, n[0])), n.splice(0, 1)), i++, n.length > 0;
	} };
}), U("zabu2", ({ step: e }) => {
	let t = { count: 0 };
	return { execute(n, r, i) {
		if (e--, t.count < 10 && e % 6 == 0) for (;;) {
			let e = Math.round(Math.random() * 200 + 40), r = Math.round(Math.random() * 160 + 10);
			if (Math.abs(e - n.playerPos.x) + Math.abs(r - n.playerPos.y) > 32) {
				i.entry(new x(e, r, !1, t));
				break;
			}
		}
		return e > 0;
	} };
}), U("fose", ({ y: e, count: t }) => W({
	count: t || 4,
	pos: [224, 64]
}, 16, (t) => new me(256, e, t))), U("beans", ({ y: e, ay: t, count: n }) => W({ count: n }, 12, (n) => new he(256, e, t || -17, n))), U("mother", ({ y: e }) => ({ execute: (t, n, r) => (r.entry(new C(e)), !1) })), U("mother_boss", ({ count: e, wait: t }) => {
	let n = 0, r = 0;
	return { execute(i, a, o) {
		if (r++, r >= t) {
			if (n >= e) return !1;
			r = 0, o.entry(new C(n % 3 * 48 + 80)), n++;
		}
		return !0;
	} };
}), U("uska", ({ count: e, y: t }) => W({ count: e }, 41, (e) => new ye(256, t, e))), U("tentacle", ({ y: e, hand: t }) => ({ execute(n, r, i) {
	let a = new w(e);
	return i.entry(a), t & 1 && i.entry(a.addHand(6)), t & 2 && i.entry(a.addHand(18)), !1;
} })), U("tentacle_boss", () => {
	let e = [
		[
			64,
			160,
			2
		],
		[
			160,
			128,
			0
		],
		[
			242,
			128,
			1
		],
		[
			350,
			160,
			0
		],
		[
			456,
			160,
			2
		]
	], t = 0;
	return { execute(n, r, i) {
		t++;
		for (let n of e) if (t === n[0] * 2) {
			let e = new w(n[1], n[2] === 0);
			i.entry(e), n[2] & 1 && i.entry(e.addHand(6)), n[2] & 2 && i.entry(e.addHand(6));
			break;
		}
		return t < 1088;
	} };
}), U("ameba", ({ y: e, pow: t }) => ({ execute(n, r, i) {
	return i.entry(new xe(e - 13, t === 1)), !1;
} })), U("cell", ({ count: e }) => ({ execute(t, n, r) {
	let i = e & 7;
	return i === 0 ? r.entry(new T(156, 78, Math.floor(Math.random() * 15) + 1)) : i === 4 && r.entry(new T(156, 136, -Math.floor(Math.random() * 15) + 1)), e--, e > 0;
} })), U("cell_end", () => {
	let e = 4, t = [
		[
			7,
			26,
			27
		],
		[
			8,
			26,
			27
		],
		[
			9,
			26,
			28
		],
		[
			10,
			26,
			28
		],
		[
			11,
			26,
			29
		],
		[
			12,
			25,
			30
		],
		[
			13,
			21,
			31
		],
		[
			14,
			21,
			31
		],
		[
			15,
			21,
			31
		],
		[
			16,
			21,
			31
		],
		[
			17,
			25,
			30
		],
		[
			18,
			26,
			29
		],
		[
			19,
			26,
			28
		],
		[
			20,
			26,
			28
		],
		[
			21,
			26,
			27
		],
		[
			22,
			26,
			27
		]
	], n = [];
	for (let e of t) for (let t = e[1]; t <= e[2]; t++) n.push({
		x: t << 3,
		y: (e[0] << 3) - 8
	});
	let r = Math.floor(n.length / 2), i = n.slice(0, r), a = n.slice(r);
	for (let e of [i, a]) for (let t = e.length - 1; t > 0; t--) {
		let n = Math.floor(Math.random() * (t + 1));
		[e[t], e[n]] = [e[n], e[t]];
	}
	for (n.splice(0, n.length); i.length > 0 || a.length > 0;) n.push(...i.splice(0, 1)), n.push(...a.splice(0, 1));
	return { execute(t, r, i) {
		return t.scroll && e--, t.updateBlock(n[0].x + e, n[0].y, 0, !1), t.updateBlock(n[1].x + e, n[1].y, 0, !1), n.splice(0, 2), n.length > 0;
	} };
}), U("close", () => {
	let e = 0;
	return { execute(t, n, r) {
		if (e++, e % 20 == 0) {
			let n = Math.floor(e / 20), r = n - 1 >> 1, i = 194 + (n & 1);
			for (let e = 0; e < 4; e++) t.updateBlock(196 + e * 8, 80 + r * 8, i + 2, (n & 1) == 0), t.updateBlock(196 + e * 8, 120 - r * 8, i, (n & 1) == 0);
		}
		return e < 128;
	} };
}), U("brain", ({ index: e }) => ({ execute(t, n, r) {
	return r.entry(new Ce(e)), !1;
} })), U("fort", () => ({ execute(e, t, n) {
	return n.entry(new D()), !1;
} }));
var je = [
	"KANGEKI!",
	"OMIGOTO!",
	"NIKUI NIKUI!",
	"ANTAWA SUGOI!",
	"MIAGETA MONDA!",
	"IUKOTONAINE!"
], G = 0;
function Me(e) {
	G = e;
}
U("message", () => {
	let e = 0, t = a(z, je[G] + " "), n = 16 - (t.length >> 1), r = a(z, "LET'S GO NEXT ZONE");
	return { execute(i, a, o) {
		i.chrRomIndex = 3;
		let s = Math.floor(e / 9);
		if (s < t.length) i.updateBlock((n + s) * 8, 168, t[s], !1);
		else if (s < t.length + r.length) i.updateBlock((7 + s - t.length) * 8, 184, r[s - t.length], !1);
		else return !1;
		return e++, !0;
	} };
}), U("bonus", () => ({ execute(e, t, n) {
	let r = a(z, "BONUS 100000");
	for (let t = 0; t < r.length; t++) e.updateBlock(t * 8 + 80, 120, r[t], !1);
	return n.addPoint(1e5), !1;
} })), U("secret", ({ y: e, mode: t }) => ({ execute(n, r, i) {
	return i.entry(new O(e, [
		"5000",
		"-1up",
		"+1up",
		"1up"
	][t])), !1;
} }));
var Ne = [
	40,
	36,
	46,
	32
];
U("moai", ({ by: e }) => ({ execute(t, n, r) {
	let i = t.getBlockChar(256, e * 8 + 5), a = Ne.indexOf(i);
	return a < 0 ? console.log("moai error", t.progress, e, i) : r.entry(new ve(e * 8 + 5, a)), !1;
} }));
var K = [], Pe = {
	checkPoint: [{
		progress: 0,
		romIndex: 3
	}],
	eventList: V("0,fort\n0,*wait,count=1,enemy=1\n0,*wait,count=120\n0,*message\n0,*wait,count=180\n0,bonus\n0,*wait,count=300"),
	blockList: h([{
		charmap: k,
		stage: A
	}]),
	stageNum: 99,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		25,
		42,
		48,
		15,
		7,
		23,
		38,
		15,
		18,
		39,
		49,
		15,
		5,
		38,
		48,
		15,
		17,
		37,
		44,
		15,
		17,
		44,
		48
	],
	brokenList: []
}, Fe = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 0
		},
		{
			progress: 512,
			romIndex: 0
		},
		{
			progress: 1024,
			romIndex: 0
		},
		{
			progress: 1536,
			romIndex: 0
		},
		{
			progress: 2048,
			romIndex: 0
		}
	],
	eventList: V("42,fan,y=32\n+70,fan,y=160\n+70,fan,y=32\n+70,fan,y=160\n+70,fan,y=32\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+32,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+32,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+32,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+32,fan,y=32\n+70,fan,y=160\n+70,fan,y=32\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96,pow=1\n+2,garun,y=160,pow=1\n+30,garun,y=96\n+2,garun,y=160\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n\n880,dee,y=18,rev=1\n+16,dee,y=18,rev=1\n+16,dee,y=18,rev=1\n\n+16,jumper,y=180,pow=1\n+48,jumper,y=180\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+16,ducker,y=180,rev=0\n+4,ducker,y=19,rev=1\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96,pow=1\n+2,garun,y=160,pow=1\n\n\n1168,dee,y=181,rev=0\n+16,dee,y=181,rev=0\n+32,dagum,y=165\n\n+40,jumper,y=180,pow=1\n\n+30,ducker,y=180,rev=0\n+4,ducker,y=19,rev=1\n\n+40,garun,y=96\n+2,garun,y=160\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96\n+2,garun,y=160\n\n+20,ducker,y=19,rev=1\n+4,ducker,y=180,rev=0\n\n+40,jumper,y=180,pow=1\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,jumper,y=180,pow=1\n\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96\n+2,garun,y=160\n\n1800,dee,y=181,rev=0\n+16,dee,y=181,rev=0\n+32,dagum,y=165\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96\n+2,garun,y=160\n\n+40,jumper,y=180\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96,pow=1\n+2,garun,y=160,pow=1\n\n+40,ducker,y=19,rev=1,pow=1\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,ducker,y=180,rev=0\n\n2304,dee,y=18,rev=1\n+16,dee,y=18,rev=1\n+32,dagum,y=18,rev=1\n\n+30,garun,y=96\n+2,garun,y=160\n+30,garun,y=96,pow=1\n+2,garun,y=160,pow=1\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+10,ducker,y=19,rev=1,pow=1\n+30,ducker,y=180,rev=0\n+40,ducker,y=19,rev=1,pow=1\n\n2480,dee,y=181,rev=0\n+16,dee,y=181,rev=0,pow=1\n+32,dagum,y=165\n\n+60,jumper,y=180\n+30,jumper,y=180\n+30,jumper,y=180\n+30,jumper,y=180,pow=1\n+30,jumper,y=180\n\n3072,volcano,x=56,y=156,count=900\n3072,volcano,x=184,y=156,count=900\n3072,*wait,count=900\n\n1518,secret,y=170,mode=0\n2660,secret,y=100,mode=2\n\n3328,*bigcore\n"),
	blockList: h([{
		charmap: k,
		stage: "[64]\nbb,00,3D,00,0E,00,3D,00,0E,3B,00,00,b1\nbd,00,0C,00,00,00,0C,00,00,00,00,00,b3\nbf,00,0E,00,00,3B,00,00,00,00,00,00,b5\nc1,00,00,2F,00,00,00,2F,00,2F,00,0B,b7\nc3,3B,00,00,3D,00,00,3B,00,00,0E,1B,b9\nbf,00,00,00,0C,2F,00,00,00,00,00,00,b5\nc1,00,0E,00,00,00,0E,00,00,00,00,00,b7\nc3,00,00,2F,00,00,00,2F,00,00,00,00,b9\nbf,00,00,00,3D,00,3D,3B,00,00,3D,20,b5\nc1,2F,00,00,00,00,0C,00,00,00,0C,22,b7\nc3,00,3D,00,0E,00,0E,00,00,00,1B,8b,98\nbf,00,0C,00,00,00,00,2F,00,80,82,8c,9a\nc1,00,00,00,0E,3B,00,00,3D,81,84,8e,ad\nc3,2F,00,00,00,00,00,00,0C,00,8a,90,9c\nbf,3B,00,00,3D,00,0E,00,00,3B,00,20,b9\nc1,00,00,00,00,00,00,2F,00,00,00,22,b5\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,20,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,22,b7\nfc,f8,1C,00,00,3B,00,00,00,00,00,20,b9\nfe,fa,00,2F,00,00,00,2F,00,2F,00,22,b5\nbf,00,00,00,3D,00,00,00,00,00,0E,20,b5\nc1,00,00,00,0C,2F,00,00,00,00,00,22,b7\nc3,00,0E,00,00,00,0E,00,00,3B,00,20,b9\nbf,00,00,2F,00,00,00,2F,00,00,00,22,b5\nc1,00,00,00,3D,00,3D,3B,00,00,3D,00,b5\nc3,2F,00,00,0C,00,0C,00,00,00,0C,0C,b7\nbf,00,3D,00,0E,00,0E,00,00,00,0E,1B,b9\nc1,00,0C,00,00,00,00,2F,00,00,00,00,b5\nc3,00,00,00,0E,3B,00,00,3D,00,00,00,b7\nbf,2F,00,00,00,00,00,00,0C,2F,00,0B,b9\nc1,3B,00,00,3D,00,0E,00,00,3B,00,00,b5\nc3,00,00,00,0C,00,00,2F,00,00,00,0B,b7\nc3,00,3D,00,0E,00,3D,00,0E,3B,00,00,b5\nbf,00,0C,00,00,00,0C,00,00,00,00,00,b7\nc1,00,0E,00,00,3B,00,00,00,00,00,00,b9\nc3,00,00,2F,00,00,00,2F,00,2F,00,0B,b5\nbf,3B,00,00,3D,00,00,3B,00,00,0E,1B,b7\nc1,00,00,00,0C,2F,00,00,00,00,00,00,b7\nc3,00,0E,00,00,00,0E,00,00,00,00,00,b5\nbf,00,00,2F,00,00,00,2F,00,00,00,00,b7\nc1,00,00,00,3D,00,3D,3B,00,00,3D,20,b5\nc3,2F,00,00,00,00,0C,00,00,00,0C,22,b7\nbf,00,3D,00,0E,00,0E,00,00,00,0E,20,b9\nc1,00,0C,00,00,00,00,2F,00,00,00,22,b5\nc3,00,00,00,0E,3B,00,00,3D,00,00,7a,a7\nbf,2F,00,00,00,00,00,00,0C,61,00,7b,5b\nc1,3B,00,00,3D,00,0E,00,8O,86,00,7d,5d\nc3,00,00,00,00,00,00,00,8I,af,00,7f,d9\nbf,00,3D,00,0E,00,3D,00,0E,8A,00,34,5f\nc1,00,0C,00,00,00,0C,00,00,00,00,36,d2\nc3,00,0E,00,00,3B,00,00,00,00,00,20,b5\nbf,00,00,2F,00,00,00,2F,00,2F,00,22,b7\nc1,3B,00,00,3D,00,00,3B,00,00,0E,20,b9\nc3,00,00,00,0C,2F,00,00,00,00,00,22,b5\nbf,00,0E,00,00,00,0E,00,00,00,00,00,b9\nc1,00,00,2F,00,00,00,2F,00,00,00,00,b5\nc3,00,00,00,3D,00,3D,3B,00,00,3D,00,b7\nbf,2F,00,00,00,00,0C,00,00,00,0C,1E,b9\nc1,00,3D,00,0E,00,0E,00,00,00,1B,0D,b5\nc3,00,0C,00,00,00,00,2F,00,00,00,00,b7\nbf,00,00,00,0E,3B,00,00,3D,00,00,00,b9\nc1,2F,00,00,00,00,00,00,0C,00,00,00,b5\nc3,00,00,00,3D,00,0E,00,00,3B,00,3D,b7\nbf,00,00,00,00,00,00,2F,00,00,00,1E,b9\n\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,00,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,1E,b7\nfc,f8,0E,00,00,3B,00,00,00,00,00,0D,b9\nfe,fa,00,2F,00,00,00,2F,00,2F,00,00,b5\nbf,3B,00,00,3D,00,00,3B,00,00,0E,00,b7\nc1,00,00,00,0C,2F,00,00,00,00,00,1E,b9\nc3,00,0E,00,00,00,0E,00,00,00,00,20,b5\nbf,00,00,2F,00,00,00,2F,00,00,00,22,b7\nc1,00,00,00,3D,00,3D,3B,00,00,3D,20,b9\nc3,2F,00,00,00,00,0C,00,00,00,0C,22,b5\nbf,00,3D,00,0E,00,0E,00,00,00,1B,9e,a7\nc1,00,0C,00,00,00,00,2F,00,8B,91,9f,5b\nc3,00,00,00,0E,3B,00,00,8O,8C,93,a1,5d\nbf,2F,00,00,00,00,00,00,8I,88,95,a3,d9\nc1,00,00,00,3D,00,0E,00,00,8^,96,a4,5f\nc3,00,00,00,00,00,00,2F,00,00,00,a5,d2\n\nbf,00,3D,00,0E,00,3D,00,0E,3B,00,20,b5\nc1,00,0C,00,00,00,0C,00,00,00,00,22,b7\nc3,00,0E,00,00,3B,00,00,00,00,00,20,b9\nbf,00,00,2F,00,00,00,2F,00,2F,00,22,b5\nc1,3B,00,00,3D,00,00,3B,00,00,0E,20,b5\nc3,00,00,00,0C,2F,00,00,00,00,00,22,b7\nbf,00,0E,00,00,00,0E,00,00,00,00,20,b9\nc1,00,00,2F,00,00,00,2F,00,00,00,22,b5\nc3,00,00,00,3D,00,3D,3B,00,00,3D,20,b5\nbf,2F,00,00,00,00,0C,00,00,00,0C,22,b7\nc1,00,3D,00,0E,00,0E,00,00,00,0E,20,b9\nc3,00,0C,00,00,00,00,2F,00,00,00,22,b5\nbf,00,00,00,0E,3B,00,00,3D,00,00,20,b5\nc1,2F,00,00,00,00,00,00,0C,00,00,22,b7\nc3,00,00,00,3D,00,0E,00,00,3B,00,20,b9\nbf,00,00,00,00,00,00,2F,00,00,00,22,b5\n\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,20,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,22,b7\nfc,f8,0E,00,00,3B,00,00,00,00,00,20,b9\nfe,fa,00,2F,00,00,00,2F,00,2F,00,22,b5\nbf,3B,00,00,3D,00,00,3B,00,00,0E,20,b5\nc1,00,00,00,0C,2F,00,00,00,00,00,22,b7\nc3,00,0E,00,00,00,0E,00,00,00,00,20,b9\nbf,00,00,2F,00,00,00,2F,00,00,00,22,b5\nc1,00,00,00,3D,00,3D,3B,00,00,3D,00,b5\nc3,2F,00,00,00,00,0C,00,00,00,0C,1E,b7\nbf,00,3D,00,0E,00,0E,00,00,00,1B,0D,b9\nc1,00,0C,00,00,00,00,2F,00,00,00,00,b5\nc3,00,00,00,0E,3B,00,00,3D,00,00,00,b7\nbf,2F,00,00,00,00,00,00,0C,00,00,00,b9\nc1,00,00,00,3D,00,0E,00,00,3B,00,3D,b5\nc3,00,00,00,00,00,00,2F,00,00,00,1E,b7\n\nbf,00,3D,00,0E,00,3D,00,0E,3B,00,00,b9\nc1,00,0C,00,00,00,0C,00,00,00,00,1E,b5\nc3,00,0E,00,00,8b,d4,00,00,00,00,0D,b7\nbf,00,00,80,82,8c,d6,ca,c5,2F,00,00,b9\nc1,3B,00,81,84,8F,d8,cc,c6,00,0E,00,b5\nc3,00,00,00,8a,9O,D9,cd,00,00,00,1E,b7\nbf,00,0E,00,00,00,0E,00,00,00,00,00,b9\nc1,00,00,2F,00,00,00,2F,00,00,00,00,b5\nc3,00,00,00,3D,00,3D,3B,00,00,3D,00,b7\nbf,2F,00,00,00,00,0C,00,00,00,0C,1E,b9\nc1,00,3D,00,0E,00,0E,00,00,00,1B,0D,b5\nc3,00,0C,00,00,00,00,2F,00,00,00,00,b7\nbf,00,00,00,0E,3B,00,00,3D,00,00,20,b5\nc1,2F,00,00,00,00,00,00,0C,00,00,22,b7\nc3,00,00,00,3D,00,0E,00,00,3B,00,20,b9\nbf,00,00,00,00,00,00,2F,00,00,00,22,b5\n\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,20,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,22,b7\nbf,00,0E,00,00,3B,00,00,00,00,00,8b,98\nc1,00,00,2F,00,00,00,2F,00,80,82,8c,9a\nc3,3B,00,00,3D,00,00,3B,00,81,84,8e,ad\nbf,00,00,00,0C,2F,00,00,00,00,8a,90,9c\nc1,00,0E,00,00,00,0E,00,00,00,00,20,b9\nc3,00,00,2F,00,00,00,2F,00,00,00,22,b5\nbf,00,00,00,3D,00,3D,3B,00,00,3D,20,b5\nc1,2F,00,00,00,00,0C,00,00,00,0C,22,b7\nc3,00,3D,00,0E,00,0E,00,00,00,00,8b,98\nbf,00,0C,00,00,00,00,2F,00,80,82,8c,9a\nc1,00,00,00,0E,3B,00,00,3D,81,84,8e,ad\nc3,2F,00,00,00,00,00,00,0C,00,8a,90,9c\nc3,00,00,00,3D,00,0E,00,00,3B,00,20,b9\nbf,00,00,00,00,00,00,2F,00,00,00,22,b5\n",
		abstract: !0
	}, {
		charmap: k,
		stage: A
	}]),
	stageNum: 1,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		25,
		42,
		48,
		15,
		7,
		23,
		38,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: []
}, Ie = "42,fan,y=32\n+70,fan,y=160\n+70,fan,y=32\n+70,fan,y=160\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+32,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n+32,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+32,fan,y=32\n+70,fan,y=160\n+70,fan,y=32\n+70,fan,y=160\n+70,fan,y=32\n+70,fan,y=160\n\n+30,garun,y=96\n+2,garun,y=160\n\n785,dee,y=52\n+2,dee,y=80,rev=1\n+14,dee,y=121,rev=1\n+2,dee,y=19\n+22,dee,y=11\n+24,dee,y=19\n+2,dee,y=121,rev=1\n+6,dee,y=80,rev=1\n+16,dee,y=52\n\n#\n+104,dee,y=172\n+56,dee,y=172\n+8,dee,y=26,rev=1\n+10,dee,y=172\n\n# 1左へ\n+69,dee,y=121,rev=1\n+16,dee,y=92,pow=1\n+8,dee,y=52\n+16,dee,y=20\n+16,dee,y=52\n+24,dee,y=92,pow=1\n+16,dagum,y=120,rev=1\n\n+50,garun,y=96\n+2,garun,y=160\n\n#\n1312,dee,y=28,pow=1\n+48,dee,y=28\n+32,dee,y=172\n+8,dee,y=132\n+32,dee,y=132\n+8,dee,y=44\n+16,dee,y=44\n+16,dee,y=172\n\n+30,garun,y=96\n+2,garun,y=160\n\n+65,dagum,y=115\n\n# 1536+14*8\n\n1648,dee,y=68,pow=1\n+16,dee,y=98,rev=1\n+16,dee,y=35,pow=1\n+16,dee,y=129,rev=1\n+64,dee,y=35\n+8,dee,y=129,rev=1,pow=1\n+40,dee,y=52\n+2,dee,y=80,rev=1\n+14,dee,y=121,rev=1\n+2,dee,y=19\n+70,dee,y=52\n\n# 1792+26*8\n2000,dee,y=172\n+16,dagum,y=115\n+4,dee,y=26,rev=1\n+36,dee,y=172\n+8,dee,y=26,rev=1\n\n+80,dee,y=121,rev=1,pow=1\n+16,dee,y=92,pow=1\n+8,dee,y=52,pow=1\n+16,dee,y=20,pow=1\n+16,dee,y=52,pow=1\n+24,dee,y=92,pow=1\n\n+16,dagum,y=120,rev=1\n\n+60,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+60,ruguru,y=60\n\n# ザブの出現\n# ５個セットが２列、ミサイルあり\n# ぶつぶつ地帯をすぎたら、５個セットが3列\n# pal=1 6フレームでつぎつぎ登場 12フレーム,9フレームでアニメーション c5(12)->c7(12)->c9(9)->cb\n+100,zabu,x=176,count=5\n\n+250,zabu,x=176,count=5\n+50,zabu,x=176,count=5\n+50,zabu,x=176,count=5\n\n3072,*zabu2,step=1000\n\n1515,secret,y=200,mode=0\n2540,secret,y=138,mode=3\n\n3328,*bigcore\n", q = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n#\nss34,2c,0000e3e4\n01ss,23,e0e10000\n27oo,2f,e2e74040\n80oo,2f,e8e04040\n12ss,23,e1e20000\ns302,2e,00e3e0e2\n4578,2f,e4e5e7e8\nss30,2c,0000e360\n34so,2b,e3e40040\n34os,27,e3e44000\n\nsooo,2e,00404040\nosoo,2d,40004040\nsoso,2a,00400040\nosos,25,40004000\n\n4378,2f,e4e3e7e8\n4302,2f,e4e3e0e2\n6302,2f,e6e3e0e2\n4s78,2d,e400e7e8\nss43,2c,0000e4e3\ns7ss,22,00e70000\n\nooso,2b,40400040,\nooos,27,40404000\n\nsss3,28,000000e3\noo45,2f,4040e4e5\noo63,2f,4040e6e3\nss4s,24,0000e400\n279a,2f,e2e7e9ea\n80bc,2f,e8e0ebec\n\ndese,2b,edee00de\nfsfs,25,ef00df00\n0202,2f,e0e2e0e2\n7172,2f,e7e1e7e2\n2778,2f,e2e7e7e8\n8078,2f,e8e0e7e8\n34s3,2b,e3e400e3\n3445,2f,e3e4e4e5\n344s,27,e3e4e400\nss04,2c,000060e4\n4527,2f,e4e5e2e7\n\ns301,2e,00e3e0e1\n2702,2f,e2e7e0e2\n6380,2f,e6e3e8e0\n4s12,2d,e400e1e2\n02ss,23,e0e20000\n78ss,23,e7e80000\n3463,2f,e3e4e6e3\n8s78,2d,e800e7e8\n8sss,21,e8000000\n\nsss0,28,000000e0\n3427,2f,e3e4e2e7\n3480,2f,e3e4e8e0\nss12,2c,0000e1e2\n\n02s7,2b,e0e200e7\nss78,2c,0000e7e8\nss02,2c,0000e0e2\ns0ss,22,00e00000\ns378,2e,00e3e7e8\nso34,2e,0040e3e4\n78oo,2f,e7e84040\nos34,2d,4000e3e4\nss18,2c,0000e1e8\n\n0427,2f,60e4e2e7\n4301,2f,e4e3e0e1\nss01,2c,0000e0e1\n27so,2b,e2e70040\noo27,2f,4040e2e7\n80os,27,e8e04000\noo80,2f,4040e8e0\nss2s,24,0000e200\n21ss,23,e2e10000\n4312,2f,e4e3e1e2\n\nss80,2c,0000e8e0\n0227,2f,e0e2e2e7\noooo,2f,40404040\no002,2f,40e0e0e2\nsss2,28,000000e2\n788s,27,e7e8e800\nssos,24,00004000\nosss,21,40000000\n2s78,2d,e200e7e8\nssso,28,00000040\nss27,2c,0000e2e7\n0280,2f,e0e2e8e0\n02so,2b,e0e20040\n7827,2f,e7e8e2e7\nsoss,22,00400000\n7880,2f,e7e8e8e0\n02o0,2f,e0e240e0\nooo7,2f,404040e7\nso02,2e,0040e0e2\n028o,2f,e0e2e840\noo78,2f,4040e7e8\n788o,2f,e7e8e840\nooo0,2f,404040e0\n02oo,2f,e0e24040\n", Le = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 0
		},
		{
			progress: 512,
			romIndex: 0,
			x: 88
		},
		{
			progress: 1024,
			romIndex: 0,
			x: 88
		},
		{
			progress: 1536,
			romIndex: 0
		},
		{
			progress: 2048,
			romIndex: 0,
			x: 88
		}
	],
	eventList: V(Ie),
	blockList: h([{
		charmap: q,
		stage: "[64]\n00,00,3D,00,s302,00,3D,00,0E,3B,00,00,00\n0F,00,0C,00,4378,00,0C,00,00,00,00,1E,00\n00,00,01ss,00,4302,3B,sss3,01ss,00,00,00,0D,00\n00,ss34,27oo,sooo,4578,ooso,oo45,279a,dese,2F,00,00,0E\n00,ss34,80oo,osoo,6302,ooos,oo63,80bc,fsfs,00,0E,00,00\n00,00,12ss,00,4378,2F,ss4s,12ss,00,00,00,1E,00\n3D,00,0E,00,4302,00,0E,00,00,00,00,00,00\n00,00,00,2F,4s78,00,00,2F,00,00,00,00,0E\n00,00,00,00,3D,00,3D,3B,00,00,3D,00,00\n00,2F,00,00,00,00,0C,00,00,00,0C,1E,00\n0B,00,3D,00,0E,00,0E,00,00,00,1B,0D,00\n00,00,0C,00,00,00,00,2F,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,00,3D,00,00,sss3,0202\n00,2F,00,00,00,00,00,00,0C,s302,00,ss43,7172\n34s3,01ss,00,00,3D,00,0E,00,00,4578,ooso,oo45,2778\n3445,279a,dese,00,00,00,00,2F,00,6302,ooos,oo63,8078\n\n3463,80bc,fsfs,00,0E,00,3D,00,0E,4s78,00,ss43,2702\n344s,12ss,0C,00,00,00,0C,00,00,00,00,ss43,8078\n00,00,0E,00,00,3B,00,00,00,00,00,ss04,2702\n00,00,00,2F,00,00,00,2F,00,2F,00,00,8s78\n00,3B,00,00,3D,00,00,3B,00,00,0E,00,00\n00,00,00,00,0C,2F,00,00,00,00,00,1E,00\n3D,00,0E,00,00,00,0E,01ss,00,00,00,00,00\n00,00,00,2F,s301,00,ss30,2702,s7ss,00,00,00,0E\n00,00,34so,soso,4527,ooso,oo45,8078,80oo,ooso,3D,00,00\n00,2F,34os,osos,6380,ooos,oo63,2702,27oo,osos,0C,1E,00\n0B,00,3D,00,4s12,00,ss04,8078,8sss,00,1B,0D,00\n00,00,0C,00,00,00,ss34,12ss,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,02ss,3D,00,00,00,00\n00,2F,00,00,00,00,00,78ss,0C,00,00,00,0E\n3B,00,00,00,3D,00,0E,00,00,3B,00,3D,00\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n\n00,00,3D,02ss,0E,00,3D,00,0E,3B,00,00,00\n0F,00,0C,78ss,00,00,0C,00,00,00,00,1E,00\nsss0,00,ss30,01ss,00,3B,00,00,00,00,00,0D,00\n3427,soso,oo45,279a,dese,00,00,2F,00,2F,00,00,0E\n3480,osos,oo63,80bc,fsfs,00,00,3B,00,00,0E,00,00\nss12,00,ss43,12ss,0C,2F,00,00,00,00,00,1E,00\n3D,00,ss04,02ss,00,00,0E,00,00,00,00,sss3,0202\n00,00,ss34,78ss,00,00,00,2F,00,s302,00,ss43,7172\n00,00,00,02s7,3D,00,3D,s378,soso,4578,ooso,oo45,2778\n00,2F,00,ss18,00,00,0C,4s78,osos,6302,ooos,oo63,8078\n0B,00,3D,ss02,0E,00,0E,00,00,4s78,1B,ss43,2702\n00,00,0C,ss78,00,00,00,2F,00,00,00,ss43,8078\n3D,00,00,ss02,s0ss,3B,00,00,3D,00,00,ss04,2702\n00,2F,00,ss78,12ss,00,00,00,0C,00,00,00,8s78\n3B,s378,soso,so34,78oo,ooso,0E,00,00,3B,00,3D,00\n00,4s78,osos,os34,78oo,osos,00,2F,00,00,00,1E,00\n\n00,00,3D,ss02,0E,00,3D,00,0E,3B,00,sss3,0202\n0F,00,0C,ss78,00,00,0C,00,00,s302,00,ss43,7172\n00,00,0E,00,00,3B,00,00,00,4578,ooso,oo45,2778\n00,00,00,2F,00,00,00,2F,00,6302,ooos,oo63,8078\n00,3B,00,00,3D,00,00,3B,00,4s78,0E,ss04,2702\n00,00,00,00,0C,s302,00,00,00,00,00,1E,8s78\n3D,00,0E,00,00,4302,0E,00,00,00,00,00,00\n00,00,00,2F,00,4378,00,2F,00,00,00,00,0E\n00,00,00,02ss,3D,4302,3D,ss02,00,00,3D,00,00\n00,2F,00,78ss,00,4378,0C,ss78,00,00,0C,1E,00\n0B,s301,3D,01ss,0E,4301,0E,ss01,00,01ss,1B,0D,00\n00,0427,soso,27so,sooo,4527,soso,oo27,soso,279a,dese,00,0E\n3D,3480,osos,80os,osoo,6380,osos,oo80,osos,80bc,fsfs,00,00\n00,ss2s,00,12ss,00,4312,00,ss12,0C,12ss,00,00,0E\n3B,00,00,02ss,3D,4s78,0E,ss02,00,3B,00,3D,00\n00,00,00,78ss,00,00,00,ss78,00,00,00,1E,00\n\n00,00,3D,00,s302,00,3D,00,0E,3B,00,00,00\n0F,00,0C,00,4378,00,0C,00,00,00,00,1E,00\n00,00,01ss,00,4302,3B,sss3,01ss,00,00,00,0D,00\n00,ss34,27oo,sooo,4578,ooso,oo45,279a,dese,2F,00,00,0E\n00,ss34,80oo,osoo,6302,ooos,oo63,80bc,fsfs,00,0E,00,00\n00,00,12ss,00,4378,2F,ss4s,12ss,00,00,00,1E,00\n3D,00,0E,00,4302,00,0E,00,00,00,00,00,00\n00,00,00,2F,4s78,00,00,2F,00,00,00,00,0E\n00,00,00,00,3D,00,3D,3B,00,00,3D,00,00\n00,2F,00,00,00,00,0C,00,00,00,0C,1E,00\n0B,00,3D,00,0E,00,0E,00,00,00,1B,0D,00\n00,00,0C,00,00,00,00,2F,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,00,3D,00,00,sss3,0202\n00,2F,00,00,00,00,00,00,0C,s302,00,ss43,7172\n34s3,01ss,00,00,3D,00,0E,00,00,4578,ooso,oo45,2778\n3445,279a,dese,00,00,00,00,2F,00,6302,ooos,oo63,8078\n\n3463,80bc,fsfs,00,0E,00,3D,00,0E,4s78,00,ss43,2702\n344s,12ss,0C,00,00,00,0C,00,00,00,00,ss43,8078\n00,00,0E,00,00,3B,00,00,00,00,00,ss04,2702\n00,00,00,2F,00,00,00,2F,00,2F,00,00,8s78\n00,3B,00,00,3D,00,00,3B,00,00,0E,00,00\n00,00,00,00,0C,2F,00,00,00,00,00,1E,00\n3D,00,0E,00,00,00,0E,01ss,00,00,00,00,00\n00,00,00,2F,s301,00,ss30,2702,s7ss,00,00,00,0E\n00,00,34so,soso,4527,ooso,oo45,8078,80oo,ooso,3D,00,00\n00,2F,34os,osos,6380,ooos,oo63,2702,27oo,osos,0C,1E,00\n0B,00,3D,00,4s12,00,ss04,8078,8sss,00,1B,0D,00\n00,00,0C,00,00,00,ss34,12ss,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,02ss,3D,00,00,00,00\n00,2F,00,00,00,00,00,78ss,0C,00,00,00,0E\n3B,00,00,00,3D,00,0E,00,00,3B,00,3D,00\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n\n00,00,3D,00,0E,00,3D,00,0E,3B,00,00,00\n0F,00,0C,00,00,00,0C,00,00,00,00,1E,00\n00,00,0E,00,00,3B,00,00,00,00,00,0D,00\n00,00,00,2F,00,00,00,2F,00,2F,00,00,0E\n00,3B,00,00,3D,00,00,3B,00,00,0E,00,00\n00,00,00,00,0C,2F,00,00,00,00,00,1E,00\nsss0,00,ssso,oooo,oooo,oooo,0E,00,sss0,00,00,00,00\n0227,ssso,oooo,oooo,oooo,oooo,oooo,2F,ss27,00,00,00,0E\n0280,oooo,oooo,oooo,oooo,oooo,oooo,oooo,oo80,02so,3D,00,00\n7827,oooo,oooo,oooo,oooo,oooo,oooo,oooo,0227,78oo,ooso,1E,00\n0280,00,soso,oooo,oooo,oooo,oooo,soss,7880,02o0,ooo7,oooo,so02\n7827,oooo,oooo,ooos,osoo,oooo,oooo,oooo,0227,7827,028o,oooo,oo78\n788o,02o0,oooo,00,0E,osos,oooo,ooo0,788s,0280,02oo,oooo,so02\noooo,ss27,02ss,00,00,00,ssos,0227,02ss,7827,78oo,oooo,oo78\n3B,ss80,00,00,3D,00,0E,ss80,00,0227,oooo,oooo,o002\n00,ss2s,00,00,00,00,00,ss2s,00,788s,ssos,osss,2s78",
		abstract: !0
	}, {
		charmap: q,
		stage: A
	}]),
	stageNum: 2,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		21,
		48,
		16,
		15,
		5,
		25,
		48,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: [64]
}, Re = "42,fan,y=32,count=5\n+70,fan,y=160,count=5\n+70,fan,y=32,count=5\n+70,fan,y=160,count=5\n\n+10,fose,y=42,count=4\n+64,fose,y=160,count=4\n\n+10,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,beans,y=128,ay=-17,count=4\n+12,beans,y=128,ay=17,count=4\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=118\n+2,garun,y=160\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+80,mother,y=128\n\n\n800,dee,y=80,rev=1,pow=1\n+128,dee,y=112,rev=1,pow=1\n+96,dee,y=131,pow=1\n+16,dee,y=131,pow=1\n\n1336,dee,y=186,pow=1\n\n1560,dee,y=186,pow=1\n+30,dee,y=58,pow=1\n\n1872,dee,y=82,rev=1,pow=1\n\n1968,dee,y=58,pow=1\n+2,dee,y=82,rev=1,pow=1\n\n2330,dee,y=186,pow=1\n+24,dee,y=58,pow=1\n+172,dee,y=58,pow=1\n\n2734,dee,y=125,pow=1\n\n792,moai,by=7\n792,moai,by=23\n+128,moai,by=11\n\n1064,moai,by=20\n+16,moai,by=15\n+48,moai,by=20\n+0,moai,by=4\n+64,moai,by=4\n+16,moai,by=23\n\n1304,moai,by=7\n+16,moai,by=12\n+48,moai,by=23\n+32,moai,by=7\n+16,moai,by=12\n\n1592,moai,by=23\n+16,moai,by=12\n+16,moai,by=7\n+64,moai,by=23\n+16,moai,by=12\n+16,moai,by=7\n\n1832,moai,by=7\n+0,moai,by=12\n+64,moai,by=23\n+16,moai,by=7\n+16,moai,by=12\n+32,moai,by=23\n\n2072,moai,by=7\n+16,moai,by=12\n+48,moai,by=23\n+32,moai,by=7\n+16,moai,by=12\n\n2360,moai,by=23\n+16,moai,by=12\n+16,moai,by=7\n+64,moai,by=23\n+16,moai,by=12\n+16,moai,by=7\n\n2600,moai,by=20\n+16,moai,by=15\n+16,moai,by=4\n+48,moai,by=15\n+16,moai,by=4\n+48,moai,by=23\n+48,moai,by=4\n\n3072,*mother_boss,count=8,wait=160\n\n1732,secret,y=192,mode=0\n2444,secret,y=64,mode=1\n\n3328,*bigcore\n", J = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n\n# 左向き\n80,3e,00808586\nxb9,3e,00b98586\n81,3f,81228788\no81,3f,81908788\nxba,3f,ba828788\n23,3f,2384898a\nx83,3f,83b5898a\n8b,3c,00008b8c\nxb6,3f,b6b78b8c\n8d,3c,00008d8e\nxb8,3d,b8008d8e\n20,38,00000020\no20,30,00000000\n73,3c,00007374\n78,3f,7879217e\nxb2,3c,0000b2b3\no78,3f,78798f7e\n70,3f,70717576\n7a,37,7a7b7f00\nxb4,34,0000b400\n72,35,72007700\n\n# 下向き\nd0,3f,d0d16b6c\nxd0,3f,d0d1e1e2\nd3,32,00d30000\nd7,3f,d7d86d6e\nxd7,3f,d7d8e3e4\nd4,33,d4d50000\nxe9,33,e9ea0000\n67,3f,67686f2c\nx67,3f,6768e5e6\nd6,33,d62e0000\nod6,33,d6d90000\nxeb,31,eb000000\n69,3f,696a2dd2\nx69,3f,696ae7e8\n2f,31,2f000000\noda,31,da000000\n\n# 右向き\n91,3a,00910094\nx91,00,00000000\na6,3c,0000a6a7\nxa6,3e,00bea6a7\n92,3f,92939596\nx92,00,00000000\n99,3b,999a009d\nx99,00,00000000\na8,3c,0000a8a9\nxa8,3f,bfc0a8a9\n97,3c,00009798\nx97,00,00000000\n9b,3f,9b9c9e24\no9b,3f,9b9c9eb0\n#x9b,3f,0000bbbc\na1,3f,a126aaab\nxa1,3f,c1a2aaab\n25,34,00002500\nx25,34,0000bd00\no25,30,00000000\n27,3f,27a4acad\nx27,3f,a3c2acad\nob1,3f,b1a4acad\na5,3d,a500aeaf\nxa5,3d,c300aeaf\n\n# 上向き\nc4,38,000000c4\nca,3f,cacb8283\nxbe,3f,bebf8283\nc5,3c,0000c5c6\nxbb,38,000000bb\ncc,3f,cccd9fa0\nxc0,3f,c0c19fa0\nc7,3c,0000c728\noc7,3c,0000c7cf\nxbc,3c,0000bcbd\nce,3f,ce2aa2a3\nxa2,3f,a2a3a2a3\n29,34,00002900\no7c,34,00007c00\nx00,30,00000000\n2b,3f,2b7dc8c9\nxc2,3f,c2c3c8c9\n", ze = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 1
		},
		{
			progress: 512,
			romIndex: 1
		},
		{
			progress: 1024,
			romIndex: 1,
			y: 112
		},
		{
			progress: 1536,
			romIndex: 1,
			y: 112
		},
		{
			progress: 2048,
			romIndex: 1,
			y: 112
		}
	],
	eventList: V(Re),
	blockList: h([{
		charmap: J,
		stage: "[64]\n# 0000c728,9b9c9e24,d62e,00000020\n# 768\n00,00,3D,00,80,00,3D,00,0E,3B,00,00,80\n0F,00,0C,20,81,00,0C,00,00,00,00,20,81\n00,00,73,78,23,3B,00,00,00,00,73,78,23\n00,00,70,7a,8b,00,00,2F,00,2F,70,7a,8b\n00,3B,72,00,8d,00,00,3B,00,00,72,00,8d\n00,00,00,00,0C,2F,00,00,00,00,00,1E,00\n3D,00,0E,00,00,00,0E,00,00,00,00,00,00\n00,00,00,2F,00,00,00,2F,00,00,00,00,0E\n00,00,00,00,3D,00,80,3B,00,00,3D,00,00\n00,2F,00,00,00,20,81,00,00,00,0C,1E,00\n0B,00,3D,00,73,78,23,00,00,00,1B,0D,00\n00,00,0C,00,70,7a,8b,2F,00,00,00,00,0E\n3D,00,00,00,72,3B,8d,00,3D,00,00,00,00\n00,2F,00,00,00,00,00,00,0C,00,00,00,0E\n3B,00,00,00,3D,00,0E,00,00,3B,00,3D,00\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n\n# 1024\n00,00,3D,00,0E,00,3D,00,0E,d0,d3,00,00\n0F,00,0C,00,00,00,0C,00,00,d7,d4,1E,00\n00,00,0E,00,00,3B,00,00,80,67,d6,0D,00\n00,00,00,2F,00,00,00,20,81,69,2f,00,0E\n00,d0,d3,00,3D,00,73,78,23,d0,d3,00,00\n00,d7,d4,00,0C,2F,70,7a,8b,d7,d4,1E,00\n3D,67,d6,00,00,00,72,00,8d,67,d6,00,00\n00,69,2f,2F,00,00,00,2F,00,69,2f,00,0E\n00,d0,d3,00,3D,00,3D,3B,00,00,3D,00,00\n00,d7,d4,00,00,00,0C,00,00,00,0C,1E,00\n0B,67,d6,00,0E,00,0E,00,00,00,1B,0D,80\n00,69,2f,00,00,00,00,2F,00,00,00,20,81\n3D,00,00,00,0E,3B,00,00,3D,00,73,78,23\n00,2F,00,00,00,00,00,00,0C,00,70,7a,8b\n3B,00,00,00,3D,00,0E,00,00,3B,72,3D,8d\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n\n# 1280\n00,00,3D,00,80,d0,d3,00,0E,3B,00,00,00\n0F,00,0C,20,81,d7,d4,00,00,00,00,1E,00\n00,00,73,78,23,67,d6,00,00,00,00,0D,00\n00,00,70,7a,8b,69,2f,2F,00,2F,91,00,a6\n00,3B,72,00,8d,00,00,3B,00,00,92,99,a8\n00,00,91,00,a6,2F,00,00,00,00,97,9b,a1\n3D,00,92,99,a8,d0,d3,00,00,00,00,25,27\n00,00,97,9b,a1,d7,d4,2F,00,00,00,00,a5\n00,00,00,25,27,67,d6,3B,00,00,3D,00,00\n00,2F,00,00,a5,69,2f,00,00,00,0C,1E,00\n0B,00,3D,00,0E,00,0E,00,00,00,1B,0D,00\n00,00,0C,00,00,00,00,2F,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,00,3D,00,00,00,00\n00,2F,00,00,00,00,00,00,0C,00,00,00,0E\n3B,00,00,00,3D,00,0E,00,00,3B,00,3D,00\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n\n# 1536\n00,00,3D,00,0E,00,3D,00,0E,3B,00,00,00\n0F,00,0C,00,00,00,0C,00,00,00,91,1E,a6\n00,00,0E,00,00,d0,d3,00,00,00,92,99,a8\n00,00,91,2F,a6,d7,d4,2F,00,2F,97,9b,a1\n00,3B,92,99,a8,67,d6,3B,00,00,0E,25,27\n00,00,97,9b,a1,69,2f,00,00,00,00,1E,a5\n3D,00,0E,25,27,00,0E,00,00,00,00,00,8b\n00,00,00,2F,a5,00,00,2F,00,00,00,00,8d\n00,00,00,00,8b,d0,d3,3B,00,00,3D,00,80\n00,2F,00,00,8d,d7,d4,00,00,00,0C,20,81\n0B,00,3D,00,80,67,d6,00,00,00,73,78,23\n00,00,0C,20,81,69,2f,2F,00,00,70,7a,8b\n3D,00,73,78,23,3B,00,00,3D,00,72,00,8d\n00,2F,70,7a,8b,00,00,00,0C,00,00,00,a6\n3B,00,72,00,8d,00,0E,00,00,3B,00,3D,00\n00,00,00,00,a6,00,00,2F,00,00,00,1E,00\n\n# 1792\n00,00,3D,c4,ca,d0,d3,00,0E,3B,00,00,00\n0F,00,0C,c5,cc,d7,d4,00,00,00,00,1E,00\n00,00,0E,c7,ce,67,d6,00,00,00,00,0D,00\n00,00,00,29,2b,69,2f,2F,00,2F,00,00,0E\n00,3B,00,00,8d,00,00,3B,00,00,0E,c4,ca\n00,00,00,00,a6,2F,00,00,00,00,00,c5,cc\n3D,00,0E,00,80,d0,d3,00,00,00,00,c7,ce\n00,00,00,20,81,d7,d4,2F,00,00,00,29,2b\n00,00,73,78,23,67,d6,3B,00,00,3D,c4,ca\n00,2F,70,7a,8b,69,2f,00,00,00,0C,c5,cc\n0B,00,72,00,8d,00,0E,00,00,00,1B,c7,ce\n00,00,0C,00,a6,00,00,2F,00,00,00,29,2b\n3D,00,00,00,8b,3B,00,00,3D,00,00,00,00\n00,2F,00,00,8d,00,00,00,0C,00,00,00,0E\n3B,00,00,00,8d,00,0E,00,00,3B,00,3D,00\n00,00,00,00,a6,00,00,2F,00,00,00,1E,00\n\n# 2048\n00,00,3D,00,80,d0,d3,00,0E,3B,00,00,00\n0F,00,0C,20,81,d7,d4,00,00,00,00,1E,00\n00,00,73,78,23,67,d6,00,00,00,00,0D,00\n00,00,70,7a,8b,69,2f,2F,00,2F,91,00,a6\n00,3B,72,00,8d,00,00,3B,00,00,92,99,a8\n00,00,91,00,a6,2F,00,00,00,00,97,9b,a1\n3D,00,92,99,a8,d0,d3,00,00,00,00,25,27\n00,00,97,9b,a1,d7,d4,2F,00,00,00,00,a5\n00,00,00,25,27,67,d6,3B,00,00,3D,00,00\n00,2F,00,00,a5,69,2f,00,00,00,0C,1E,00\n0B,00,3D,00,0E,00,0E,00,00,00,1B,0D,00\n00,00,0C,00,00,00,00,2F,00,00,00,00,0E\n3D,00,00,00,0E,3B,00,00,3D,00,00,00,00\n00,2F,00,00,00,00,00,00,0C,00,00,00,0E\n3B,00,00,00,3D,00,0E,00,00,3B,00,3D,00\n00,00,00,00,00,00,00,2F,00,00,00,1E,00\n\n# 2304\n00,00,3D,00,0E,00,3D,00,0E,3B,00,00,00\n0F,00,0C,00,00,00,0C,00,00,00,91,1E,a6\n00,00,0E,00,00,d0,d3,00,00,00,92,99,a8\n00,00,91,2F,a6,d7,d4,2F,00,2F,97,9b,a1\n00,3B,92,99,a8,67,d6,3B,00,00,0E,25,27\n00,00,97,9b,a1,69,2f,00,00,00,00,1E,a5\n3D,00,0E,25,27,00,0E,00,00,00,00,00,8b\n00,00,00,2F,a5,00,00,2F,00,00,00,00,8d\n00,00,00,00,8b,d0,d3,3B,00,00,3D,00,80\n00,2F,00,00,8d,d7,d4,00,00,00,0C,20,81\n0B,00,3D,00,80,67,d6,00,00,00,73,78,23\n00,00,0C,20,81,69,2f,2F,00,00,70,7a,8b\n3D,00,73,78,23,3B,00,00,3D,00,72,00,8d\n00,2F,70,7a,8b,00,00,00,0C,00,00,00,a6\n3B,00,72,00,8d,00,0E,00,00,3B,00,3D,00\n00,00,00,00,a6,00,00,2F,00,00,00,1E,00\n\n# 2560\n00,00,3D,00,0E,00,3D,00,0E,d0,d3,00,00\n0F,00,0C,00,00,00,91,00,a6,d7,d4,1E,00\n00,d0,d3,00,00,3B,92,99,a8,67,d6,0D,00\n00,d7,d4,2F,00,00,97,9b,a1,69,2f,00,0E\n00,67,d6,00,3D,00,00,25,27,d0,d3,00,00\n00,69,2f,00,0C,2F,00,00,a5,d7,d4,1E,00\n3D,d0,d3,00,00,00,0E,00,80,67,d6,00,00\n00,d7,d4,2F,00,00,00,20,81,69,2f,00,0E\n00,67,d6,00,3D,00,73,78,23,00,3D,00,00\n00,69,2f,00,00,00,70,7a,8b,00,0C,1E,00\n0B,00,3D,00,0E,00,72,00,8d,00,1B,0D,80\n00,00,0C,00,00,00,00,2F,a6,00,00,20,81\n3D,d0,d3,00,0E,3B,00,00,3D,00,73,78,23\n00,d7,d4,00,00,00,00,00,0C,00,70,7a,8b\n3B,67,d6,00,3D,00,0E,00,00,3B,72,3D,8d\n00,69,2f,00,00,00,00,2F,00,00,00,1E,a6",
		abstract: !0
	}, {
		charmap: J,
		stage: A
	}]),
	stageNum: 3,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		5,
		25,
		48,
		15,
		6,
		24,
		39,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: []
}, Be = "42,fan,y=32,count=5\n+70,fan,y=160,count=5\n+70,fan,y=32,count=5\n+70,fan,y=160,count=5\n+70,fan,y=32,count=5\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,beans,y=128,ay=-17,count=4\n+12,beans,y=128,ay=17,count=4\n\n+50,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+50,fan,y=32,count=5\n+70,fan,y=160,count=5\n+70,fan,y=32,count=5\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60,pow=1\n+2,garun,y=110,pow=1\n+2,garun,y=160,pow=1\n\n# 24*8+768=192+768=960\n\n960,dee,y=183\n+16,dee,y=183\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,dee,y=16,rev=1\n+16,dee,y=16,rev=1\n+33,dagum,y=18,rev=1\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n# 1024+22*8=\n\n1200,dee,y=183\n+16,dee,y=183\n+33,dagum,y=165\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,garun,y=80\n+2,garun,y=150\n\n+40,garun,y=80\n+2,garun,y=150\n\n+10,ducker,y=19,rev=1\n+20,ducker,y=180,pow=1\n+20,ducker,y=19,rev=1\n\n# 1280+176\n1456,dee,y=16,rev=1\n+16,dee,y=16,rev=1\n\n+64,ducker,y=19,rev=1\n+2,ducker,y=180,pow=1\n\n+30,jumper,y=180\n+40,jumper,y=180,pow=1\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ducker,y=19,rev=1\n\n+20,jumper,y=180\n\n# 1538+26*8\n1746,dee,y=183\n+32,dee,y=183\n+32,dagum,y=165\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,garun,y=60\n+2,garun,y=110\n\n+40,garun,y=80\n+2,garun,y=140\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ducker,y=19,rev=1\n\n+20,jumper,y=180\n\n# 2048 garunがくっついて3つ\n2048,garun,y=60\n+2,garun,y=80\n+2,garun,y=100\n\n+20,garun,y=80\n+2,garun,y=100\n+2,garun,y=120\n\n+20,jumper,y=180\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+64,ducker,y=19,rev=1\n+2,ducker,y=180\n\n+40,jumper,y=180,pow=1\n\n+20,garun,y=80\n+2,garun,y=100\n+2,garun,y=120\n\n+20,garun,y=80\n+2,garun,y=100\n+2,garun,y=120\n\n+40,jumper,y=180,pow=1\n\n+64,ducker,y=19,rev=1\n+2,ducker,y=180\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,garun,y=60\n+2,garun,y=110\n\n+40,garun,y=60\n+2,garun,y=110\n\n+40,jumper,y=180,pow=1\n\n+64,ducker,y=19,rev=1,pow=1\n+2,ducker,y=180\n\n+40,jumper,y=180\n+40,jumper,y=180,pow=1\n+40,jumper,y=180\n\n+64,ducker,y=19,rev=1\n+2,ducker,y=180\n\n+40,jumper,y=180\n\n# 2816+128\n\n2944,dagum,y=18,rev=1\n\n\n3072,volcano,x=56,y=36,count=900,rev=1\n3072,volcano,x=184,y=36,count=900,rev=1\n3072,*wait,count=900\n\n1296,secret,y=44,mode=0\n1840,secret,y=44,mode=0\n2682,secret,y=100,mode=3\n\n3328,*bigcore\n", Y = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n#\nbf,3f,ddddbfc0\nc1,3f,ddddc1c2\nc3,3f,ddddc3c4\nb5,3f,b5b6dcdc\nb7,3f,b7b8dcdc\nb9,3f,b9badcdc\n2c,20,2c2d2829\n2e,20,2e2f2a2b\n# さかさ山\nd4,3f,ddddd4d5\nce,32,00ce0000\nd6,3f,ddddd6d7\ncf,3f,cfd0cacb\nc7,3b,c7c800c5\ndb,3f,dddddbd8\nd1,3f,d1d249cc\nDB,37,dbc9c600\nd9,3f,ddddd9c9\nd3,35,d300cd00\n# 空間の山\nf0,3c,0000f0f1\nf2,3c,0000f2f3\nf4,3f,f4f5dcdc\nf6,3f,f6f7dcdc\n1a,32,001a0000\n\n6d,3f,dddd6d6e\n44,3f,44457374\n7c,3f,7c7dcacb\n\n96,3f,dddd9688\n46,3f,46887576\n38,3f,383349cc\n\n6f,3f,dddd6f8e\n47,3f,47487778\n39,35,3900cd00\n\n8f,3f,dddd8f95\n49,37,494a7900\n\n# さかさ低い山\n41,3f,dddd416a\n59,3b,59410070\n6b,3f,dddd6b6d\n42,3f,42437172\n\nfc,3f,ddddfcfd\nf8,33,f8f90000\nfe,3f,ddddfeff\nfa,33,fafb0000\n\n# 空中の山\n8b,3e,008b9192\nD4,3b,d4d500ce\n\n80,38,00000080\n82,3f,82838687\n8c,3f,8c8d9394\nD6,3f,d6d7cfd0\nca,3f,cacbc7c8\nc5,32,00c50000\n\n81,34,00008100\n84,3f,8485af89\n8e,3f,8e8f8895\n88,3f,88d8d1d2\ncc,3f,88ccdbc9\nc6,31,c6000000\n\n8a,34,00008a00\n90,3d,90005685\nD9,37,d9c9d300\ncd,31,cd000000", X = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 0
		},
		{
			progress: 512,
			romIndex: 0
		},
		{
			progress: 1024,
			romIndex: 0
		},
		{
			progress: 1536,
			romIndex: 0
		},
		{
			progress: 2048,
			romIndex: 0
		}
	],
	eventList: V(Be),
	blockList: h([{
		charmap: Y,
		stage: "[64]\nc3,00,3D,00,0E,00,3D,00,0E,3B,00,00,b9\nbf,00,0C,00,00,00,0C,00,00,00,00,1E,b5\nc1,00,0E,00,00,3B,00,00,00,00,00,0D,b7\nc3,00,00,2F,00,00,00,2F,00,2F,00,00,b9\nbf,3B,00,00,3D,00,00,3B,00,00,0E,00,b5\nc1,00,00,00,0C,2F,00,00,00,00,00,1E,b7\nc3,00,0E,00,00,00,0E,00,00,00,00,00,b9\nbf,00,00,2F,00,00,00,2F,00,00,00,00,b5\nbf,2c,00,00,3D,00,3D,3B,00,00,3D,00,b7\nc1,2e,00,00,00,00,0C,00,00,00,0C,1E,b9\nd4,ce,3D,00,0E,00,0E,00,00,00,1B,0D,b5\nd6,cf,c7,00,00,00,00,2F,00,00,00,00,b7\ndb,d1,DB,00,0E,3B,00,00,3D,00,00,00,b9\nd9,d3,00,00,00,00,00,00,0C,00,00,00,b5\nc3,2c,00,00,3D,00,0E,00,00,3B,00,3D,b7\nbf,2e,00,00,00,00,00,2F,00,00,00,1E,b9\n\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,00,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,1E,b7\nbf,00,0E,00,00,3B,00,00,00,00,00,0D,b9\nc1,00,00,2F,00,00,00,2F,00,2F,00,00,b5\nc3,3B,00,00,3D,00,00,3B,00,00,0E,00,b7\nbf,00,00,00,0C,2F,00,00,00,00,00,1E,b9\nc1,00,0E,00,00,00,0E,00,00,00,00,f0,f4\nc3,00,00,2F,00,00,00,2F,00,00,00,f2,f6\nbf,00,00,00,3D,00,3D,3B,00,00,3D,00,b5\nc1,2F,00,00,00,00,0C,00,00,00,0C,1E,b7\nbf,2c,3D,00,0E,00,0E,00,00,00,1B,0D,b9\nc1,2e,0C,00,00,00,00,2F,00,00,00,00,b5\nc3,2c,00,00,0E,3B,00,00,3D,00,00,00,b7\nbf,2e,00,00,00,00,00,00,0C,00,00,00,b9\n41,59,00,00,3D,00,0E,00,00,3B,00,3D,b5\n6b,42,00,1a,00,00,00,2F,00,00,00,1E,b7\n\n6d,44,00,7c,c7,00,3D,00,0E,3B,00,00,b9\n96,46,00,38,DB,00,0C,00,00,00,00,1E,b5\n6f,47,00,39,00,3B,00,00,00,00,00,0D,b7\n8f,49,00,2F,00,00,00,2F,00,2F,00,00,b9\nbf,2c,00,00,3D,00,00,3B,00,00,0E,00,b5\nc1,2e,00,00,0C,2F,00,00,00,00,00,1E,b7\nc3,2c,0E,00,00,00,0E,00,00,00,00,00,b9\nbf,2e,00,2F,00,00,00,2F,00,00,00,00,b5\nc3,00,00,00,3D,00,3D,3B,00,00,3D,00,b7\nbf,2F,00,00,00,00,0C,00,00,00,0C,1E,b9\nc1,00,3D,00,0E,00,0E,00,00,00,1B,0D,b5\nc3,00,0C,00,00,00,00,2F,00,00,00,00,b7\nbf,00,00,00,0E,3B,00,00,3D,00,00,00,b9\nc1,2F,00,00,00,00,00,00,0C,00,00,00,b5\nc3,00,00,00,3D,00,0E,00,00,3B,00,3D,b7\nbf,00,00,00,00,00,00,2F,00,00,00,1E,b9\n\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,00,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,1E,b7\nbf,00,0E,00,00,3B,00,00,00,00,00,f0,f4\nc1,00,00,2F,00,00,00,2F,00,2F,00,f2,f6\nc3,3B,00,00,3D,00,00,3B,00,00,0E,00,b9\nbf,00,00,00,0C,2F,00,00,00,00,00,1E,b5\nc1,00,0E,00,00,00,0E,00,00,00,00,00,b7\nc3,00,00,2F,00,00,00,2F,00,00,00,00,b9\nbf,00,00,00,3D,00,3D,3B,00,00,3D,00,b5\nc1,2F,00,00,00,00,0C,00,00,00,0C,1E,b7\nc3,00,3D,00,0E,00,0E,00,00,00,1B,0D,b9\nbf,00,0C,00,00,00,00,2F,00,00,00,00,b5\nbf,2c,00,00,0E,3B,00,00,3D,00,00,00,b7\nc1,2e,00,00,00,00,00,00,0C,00,00,00,b9\nc3,2c,00,00,3D,00,0E,00,00,3B,00,3D,b5\nbf,2e,00,00,00,00,00,2F,00,00,00,1E,b7\n\n41,59,3D,00,0E,00,3D,00,0E,3B,00,00,b9\n6b,42,00,1a,00,00,0C,00,00,00,00,1E,b5\n6d,44,00,7c,c7,3B,00,00,00,00,00,0D,b7\n96,46,00,38,DB,00,00,2F,00,2F,00,00,b9\n6f,47,00,39,3D,00,00,3B,00,00,0E,00,b5\n8f,49,00,00,0C,2F,00,00,00,00,00,1E,b7\nbf,2c,0E,00,00,00,0E,00,00,00,00,00,b9\nc1,2e,00,2F,00,00,00,2F,00,00,00,00,b5\nc3,2c,00,00,3D,00,3D,3B,00,00,3D,00,b7\nbf,2e,00,00,00,00,0C,00,00,00,0C,1E,b9\nbf,2c,3D,00,0E,00,0E,00,00,00,1B,0D,b5\nc1,2e,0C,00,00,00,00,2F,00,00,00,00,b7\nc3,2c,00,00,0E,3B,00,00,3D,00,00,00,b9\nbf,2e,00,00,00,00,00,00,0C,00,00,00,b5\nbf,2c,00,00,3D,00,0E,00,00,3B,00,3D,b7\nc1,2e,00,00,00,00,00,2F,00,00,00,1E,b9\n\nc3,2c,3D,00,0E,00,3D,00,0E,3B,00,00,b5\nbf,2e,0C,00,00,00,0C,00,00,00,00,1E,b7\nbf,2c,0E,00,00,3B,00,00,00,00,00,0D,b9\nc1,2e,00,2F,00,00,00,2F,00,2F,00,00,b5\nc3,2c,00,00,3D,00,00,3B,00,00,0E,00,b7\nbf,2e,00,00,0C,2F,00,00,00,00,00,1E,b9\nbf,2c,0E,00,00,00,0E,00,00,00,00,00,b5\nc1,2e,00,2F,00,00,00,2F,00,00,00,00,b7\nc3,2c,00,00,3D,00,3D,3B,00,00,3D,00,b9\nbf,2e,00,00,00,00,0C,00,00,00,0C,1E,b5\nbf,2c,3D,00,0E,00,0E,00,00,00,1B,0D,b7\nc1,2e,0C,00,00,00,00,2F,00,00,00,00,b9\nc3,2c,00,00,0E,3B,00,00,3D,00,00,f0,f4\nbf,2e,00,00,00,00,00,00,0C,00,00,f2,f6\nbf,2c,00,00,3D,00,0E,00,00,3B,00,3D,b5\nc1,2e,00,00,00,00,00,2F,00,00,00,1E,b7\n\nc3,00,3D,00,0E,00,3D,00,0E,3B,00,00,b9\nbf,00,0C,00,00,00,0C,00,00,00,00,1E,b5\nc1,00,0E,00,00,3B,00,00,00,00,00,0D,b7\nc3,00,00,2F,00,00,00,2F,00,2F,00,00,b9\nbf,3B,00,00,3D,00,00,3B,00,00,0E,00,b5\nc1,00,00,00,0C,2F,00,00,00,00,00,1E,b7\nc3,00,0E,00,00,00,0E,00,00,00,00,00,b9\nbf,00,00,2F,00,00,00,2F,00,00,00,00,b5\nc1,00,00,00,3D,00,3D,3B,00,00,3D,00,b7\nc3,2F,00,00,00,00,0C,00,00,00,0C,1E,b9\nfc,f8,3D,00,0E,00,0E,00,00,00,1B,0D,b5\nfe,fa,0C,00,00,00,00,2F,00,00,00,00,b7\nbf,00,00,00,0E,3B,00,00,3D,00,00,00,b9\nc1,2F,00,00,00,00,00,00,0C,00,00,00,b5\nc3,00,00,00,3D,00,0E,00,00,3B,00,3D,b7\nbf,00,00,00,00,00,00,2F,00,00,00,1E,b9\n\nc1,00,3D,00,0E,00,3D,00,0E,3B,00,00,b5\nc3,00,0C,00,00,00,0C,00,00,00,00,1E,b7\nbf,00,0E,00,00,3B,00,00,00,00,00,0D,b9\nc1,00,00,2F,00,00,00,2F,00,2F,00,00,b5\nc3,3B,00,00,3D,00,00,3B,00,00,0E,00,b7\nbf,00,00,00,0C,2F,00,00,00,00,00,1E,b9\nc1,00,0E,00,00,00,0E,00,00,00,00,00,b5\nc3,00,00,2F,00,00,00,2F,00,00,00,00,b7\nbf,00,00,00,3D,8b,D4,3B,00,00,3D,00,b9\nc1,2F,00,80,82,8c,D6,ca,c5,00,0C,1E,b5\nc3,00,3D,81,84,8e,88,cc,c6,00,1B,0D,b7\nbf,00,0C,00,8a,90,D9,cd,00,00,00,00,b9\nc1,00,00,00,0E,3B,00,00,3D,00,00,00,b5\nc3,2F,00,00,00,00,00,00,0C,00,00,00,b7\nbf,00,00,00,3D,00,0E,00,00,3B,00,3D,b9\nc1,00,00,00,00,00,00,2F,00,00,00,1E,b5\n\nbf,2c,3D,00,0E,00,3D,00,0E,3B,00,00,b7\nc1,2e,0C,00,00,00,0C,00,00,00,00,1E,b9\nd4,ce,0E,00,00,3B,00,00,00,00,00,0D,b5\nd6,cf,c7,2F,00,00,00,2F,00,2F,00,00,b7\ndb,d1,DB,00,3D,00,00,3B,00,00,0E,00,b9\nd9,d3,00,00,0C,2F,00,00,00,00,00,1E,b5\nbf,2c,0E,00,00,00,0E,00,00,00,00,00,b7\nc1,2e,00,2F,00,00,00,2F,00,00,00,00,b9\nc3,2c,00,00,3D,00,3D,3B,00,00,3D,00,b5\nbf,2e,00,00,00,00,0C,00,00,00,0C,1E,b7\nd4,ce,3D,00,0E,00,0E,00,00,00,1B,0D,b9\nd6,cf,c7,00,00,00,00,2F,00,00,00,00,b5\ndb,d1,DB,00,0E,3B,00,00,3D,00,00,00,b7\nd9,d3,00,00,00,00,00,00,0C,00,00,00,b9\nc3,2c,00,00,3D,00,0E,00,00,3B,00,3D,b9\nbf,2e,00,00,00,00,00,2F,00,00,00,1E,b5\n",
		abstract: !0
	}, {
		charmap: Y,
		stage: A
	}]),
	stageNum: 4,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		25,
		42,
		48,
		15,
		7,
		23,
		38,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: []
}, Ve = "# down,up,rugle*3,rugle*3,beans,beans, down,up, rulge*3,rugle*3,beans,beans,down,up,rugle*3,rugle*3,beans,beans,down,up,rugle*3,rugle*3\n\n0,uska,y=160,count=4\n+80,uska,y=42,count=4\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,beans,y=128,ay=-17,count=4\n+12,beans,y=128,ay=17,count=4\n\n256,uska,y=160,count=4\n+80,uska,y=42,count=4\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,beans,y=128,ay=-17,count=4\n+12,beans,y=128,ay=17,count=4\n\n\n512,uska,y=160,count=4\n+80,uska,y=42,count=4\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,beans,y=128,ay=-17,count=4\n+12,beans,y=128,ay=17,count=4\n\n768,uska,y=160,count=4\n+80,uska,y=42,count=4\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n\n1124,tentacle,y=138,hand=1\n+128,tentacle,y=72,hand=3\n\n+128,tentacle,y=138,hand=2\n+96,tentacle,y=88,hand=3\n\n+160,tentacle,y=88,hand=1\n+128,tentacle,y=72,hand=3\n\n+128,tentacle,y=138,hand=2\n+96,tentacle,y=88,hand=3\n\n+160,tentacle,y=138,hand=1\n+128,tentacle,y=72,hand=3\n\n+96,tentacle,y=138,hand=2\n+160,tentacle,y=88,hand=3\n\n+128,tentacle,y=138,hand=1\n\n# ここで止まる\n2816,*tentacle_boss\n\n# 下\n# 早い触手のないやつ\n# 上　下から+178\n# 早い触手のないやつ\n# 下　上から+214\n# 早い触手のないやつ\n\n3072,*bigcore\n", Z = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n#\n", He = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 1
		},
		{
			progress: 512,
			romIndex: 1
		},
		{
			progress: 1024,
			romIndex: 1
		},
		{
			progress: 1536,
			romIndex: 1
		},
		{
			progress: 2048,
			romIndex: 1
		}
	],
	eventList: V(Ve),
	blockList: h([{
		charmap: Z,
		stage: "[64]\n",
		abstract: !0
	}, {
		charmap: Z,
		stage: A
	}]),
	stageNum: 5,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		25,
		42,
		48,
		15,
		7,
		23,
		38,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: []
}, Ue = "42,fan,y=42,count=5\n+70,fan,y=170,count=5\n+70,fan,y=42,count=5\n+70,fan,y=170,count=5\n\n+40,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n\n+30,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+30,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n512,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n# ここに地上物など\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+20,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n#\n814,dagum,y=144\n944,dee,y=162,rev=0\n+16,dee,y=162,rev=0\n+48,dee,y=34,rev=1\n+18,dee,y=34,rev=1\n\n1200,dee,y=162,rev=0\n+16,dee,y=162,rev=0\n\n1712,dee,y=34,rev=1\n+16,dee,y=34,rev=1\n\n+200,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n2032,dagum,y=144\n\n\n2414,dee,y=162,rev=0,pow=1\n+2,dee,y=34,rev=1\n+14,dee,y=162,rev=0,pow=1\n+2,dee,y=34,rev=1\n\n+40,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n+54,dee,y=76,rev=1,pow=1\n+2,dee,y=122,rev=0,pow=1\n+16,dee,y=76,rev=1,pow=1\n+2,dee,y=122,rev=0,pow=1\n\n+40,garun,y=60\n+2,garun,y=110\n+2,garun,y=160\n\n# y=123, e5(1):e7(1) e9:eb ed:ef efH:edH ebH:e9H e7H:e5H e3H:e1H e1:e3 e5:e7 e9:eb frame=10\n# 768:b(160,64)\n928,ameba,y=64\n# 1024:b(88,136),b(96,160),p(152,40),b(168,72),b(184,40),b(200,72)\n1112,ameba,y=136\n+8,ameba,y=160\n+56,ameba,y=40,pow=1\n+16,ameba,y=72\n+16,ameba,y=40\n+16,ameba,y=72\n\n# 1280:p(8,40),b(24,72),b(56,40),b(56,104),b(64,72)\n#      p(88,96), b(120,176), b(136,48), b(160,96), b(184,120)\n#      p(200,88),p(216,104),p(216,136),p(224,160)\n1288,ameba,y=40,pow=1\n+16,ameba,y=72\n+32,ameba,y=40\n+0,ameba,y=104\n+8,ameba,y=72\n+24,ameba,y=96,pow=1\n+32,ameba,y=176\n+16,ameba,y=48\n+24,ameba,y=96\n+24,ameba,y=120\n+16,ameba,y=88,pow=1\n+16,ameba,y=104,pow=1\n+0,ameba,y=136,pow=1\n+8,ameba,y=160,pow=1\n\n# 1536:p(56,40),b(64,64),p(88,88),b(120,72),p(120,136),b(128,104),p(152,128),b(160,160)\n1592,ameba,y=40,pow=1\n+8,ameba,y=64\n+24,ameba,y=88,pow=1\n+32,ameba,y=72\n+0,ameba,y=136,pow=1\n+8,ameba,y=104\n+24,ameba,y=128,pow=1\n+8,ameba,y=160\n\n# 1792:p(8,40),b(24,72),b(56,40),b(56,104),b(64,72),p(88,96),p(184,176)\n1800,ameba,y=40,pow=1\n+16,ameba,y=72\n+32,ameba,y=40\n+0,ameba,y=104\n+8,ameba,y=72\n+24,ameba,y=96,pow=1\n+96,ameba,y=176,pow=1\n\n# 2048:p(24,40),p(32,64),p(56,88),b(88,72),p(88,136),p(96,104),b(120,128),b(128,160),p(224,64)\n2072,ameba,y=40,pow=1\n+8,ameba,y=64,pow=1\n+24,ameba,y=88\n+32,ameba,y=72\n+0,ameba,y=136,pow=1\n+8,ameba,y=104,pow=1\n+24,ameba,y=128\n+8,ameba,y=160\n+96,ameba,y=64\n\n# 2304:p(8,48),b(24,64), b(232,40), p(232,184),\n2312,ameba,y=48,pow=1\n+16,ameba,y=64\n+208,ameba,y=40\n+0,ameba,y=184,pow=1\n+32,ameba,y=40\n+0,ameba,y=184,pow=1\n\n2550,secret,y=28,mode=2\n\n2816,*cell,count=900\n+0,cell_end\n+256,wait,count=1\n", Q = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n#\n\n# 上\n68,3f,68697879\nd5,3d,d500d6d7\ne6,3b,e6e700e5\n4a,3f,4a4b5a5b\n4c,3f,4c4d5c5d\n42,3f,42435253\n86,37,86878500\n75,3e,00757677\n44,3f,44455455\n46,3f,46475657\ne7,3f,e7e7e55a\n4b,3f,4b4c5b5c\n\neS,3b,e6d600e6\nd7,3d,d7006869\nd6,3f,d6d7e6e7\neg,33,e6790000\ndF,34,0000d500\ne5,32,00e50000\n4A,3c,00004a4b\n5A,33,5a5b0000\n\n4Z,3c,00004243\n52,33,52530000\n\n# 下\nS6,3f,86875a6e\nE6,3f,e6e76ec7\nD5,3f,d540d6d7\n4175,3f,41757677\n\n4w,3f,44475385\n4W,38,00000044\n76,3f,76778687\n55,31,55000000\n45,3c,00004445\n54,33,54550000\n7S,38,00000075\n\nS8,3c,00006869\n78,33,78790000\n\n# 網\nw2,32,00410000\nw3,33,40410000\nw5,35,40004100\nw6,36,00414100\nw7,37,40414100\nw9,39,40000040\nwa,3a,00410040\nwb,3b,40410040\nwc,3c,00004140\nwd,3d,40004140\nwe,3e,00414140\nwf,3f,40414140\n\nW1,31,41000000\nW2,32,00400000\nW5,35,41004000\nWa,3a,00400041\nWe,3e,00404041\nWf,3f,41404041\n\n# 内側\n70,2f,70718081\nd8,2f,d8fce8e9\nbb,23,bbbb0000\nb2,2f,b274c284\n72,2f,72738283\nBB,2c,0000bbbb\n6c,2f,6c8f7edf\n67,2f,676a886b\n\n# ボス\n85,39,8500006d\nfd,36,00fdd500\n25,3e,00256e6f\n7f,32,007f0000\n95,38,00000095\na5,3a,00a500b5\nc5,32,00c50000\nef,38,000000ef\nfe,3b,feee002d\n\n20,3e,00204647\n48,3c,00004849\n90,34,00009000\n56,3b,56570022\n26,3f,26279192\n96,3c,00009697\na6,3f,a6a7b6b7\nc6,33,c6c70000\na1,3f,a1a22e2f\n2a,3e,002a4c4d\n5c,3b,5c5d0028\n\n21,3d,21004849\n58,3f,58592324\n50,31,50000000\n89,3e,00899899\na8,3f,a8a9b8b9\nc8,3b,c8c900d9\n51,34,00005100\n2b,3f,2b2c4e4f\n5e,37,5e5f2900\n\na0,3d,a000b0b1\nc0,3f,c0c1d0d1\ne0,3f,e0e17f7b\n8a,3f,8a8b9a9b\naa,37,aaabba00\nca,3f,cacbdadb\nea,3f,eaeb9394\na3,3f,a3a4b3b4\nc3,37,c3c4d300\ne3,31,e3000000\n\nd2,34,0000d200\ne2,3d,e2007c7d\n8c,3f,8c8d9c9d\nac,3f,acadbcbd\ncc,3f,cccddcdd\nec,37,ecedd400\n\n8e,3d,8e009e9f\nae,3f,aeafbebf\nce,37,cecfde00\n", We = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 2
		},
		{
			progress: 512,
			romIndex: 2
		},
		{
			progress: 1024,
			romIndex: 2
		},
		{
			progress: 1536,
			romIndex: 2,
			x: 40,
			y: 160
		},
		{
			progress: 2048,
			romIndex: 2,
			x: 72,
			y: 160
		}
	],
	eventList: V(Ue),
	blockList: h([{
		charmap: Q,
		stage: "[64]\n68,00,3D,00,0E,00,3D,00,0E,3B,00,00,42\nd5,e6,0C,00,00,00,0C,00,00,00,00,75,S6\n00,4a,0E,00,00,3B,00,00,00,00,00,44,00\n00,4c,00,2F,00,00,00,2F,00,2F,00,46,0E\n00,4c,00,00,3D,00,00,3B,00,00,0E,46,00\n00,42,00,00,0C,2F,00,00,00,00,00,68,00\n75,86,0E,00,00,00,0E,00,00,00,00,d5,E6\n44,00,00,2F,00,00,00,2F,00,00,00,00,4a\n46,00,wc,wf,w3,00,3D,3B,00,00,3D,00,42\n46,wc,wf,wf,wb,00,0C,00,00,00,0C,75,S6\n46,wc,wf,00,wf,wf,wb,00,00,00,1B,44,00\n46,00,wc,wf,wf,wf,w7,2F,00,00,00,46,0E\n68,00,00,00,0E,3B,00,00,3D,00,00,46,00\nd5,e6,00,00,00,00,00,00,0C,00,00,68,00\n3B,4a,00,00,3D,00,0E,00,00,3B,00,d5,E6\n00,4c,00,00,00,00,00,2F,00,00,00,1E,4a\n\n#\n00,42,3D,00,0E,00,3D,00,0E,3B,00,00,42\n75,86,0C,00,00,00,0C,00,00,00,00,75,S6\n44,00,0E,00,00,3B,00,00,00,00,00,44,00\n68,00,00,2F,00,00,00,2F,00,2F,00,46,0E\nd5,e7,00,00,3D,00,00,3B,w6,wf,w3,46,00\n00,4b,00,00,0C,2F,00,w6,wd,wf,wb,68,00\n3D,42,0E,00,00,00,0E,w9,we,00,wf,d5,E6\n75,86,00,2F,00,00,00,wc,wf,wf,wf,00,4a\n44,00,00,wa,3D,00,3D,3B,00,00,3D,00,42\n46,w7,w9,wf,00,00,0C,00,00,00,0C,75,S6\n46,w9,we,w7,wd,wf,w3,00,00,00,1B,44,00\n46,w6,w9,w9,we,w7,00,2F,00,00,00,46,0E\n46,w9,we,w6,wd,wf,w3,00,3D,00,00,46,00\n46,wc,wf,w9,we,w7,00,00,0C,00,00,68,0E\n46,00,00,wf,wb,wf,w3,00,00,3B,00,d5,E6\n46,00,00,wd,wf,w7,00,2F,00,00,00,1E,4a\n\n#\n46,w7,wd,wb,we,wf,wb,00,0E,3B,00,00,42\n46,wb,we,w7,wd,wf,w7,00,00,00,00,75,S6\n46,wf,wf,wb,we,wf,wf,wf,wb,00,00,44,00\n46,w6,wd,w7,wd,w6,wd,wf,w7,2F,00,46,0E\n46,w9,we,00,3D,wb,w6,wf,wb,00,0E,46,00\n46,wc,wf,w9,w6,2F,wd,wf,w7,00,00,68,00\n46,we,wf,wf,wb,00,we,00,00,Wf,Wf,D5,E6\n46,w5,w5,wd,wf,wf,wf,2F,00,Wf,W5,Wf,4a\n46,Wf,W5,W2,3D,wa,wa,wa,00,Wf,Wa,Wf,42\n46,Wf,Wa,W1,wc,wf,wf,wf,w3,Wf,W5,4175,S6\n46,Wf,Wf,00,we,00,w7,w9,00,00,1B,44,00\n46,Wf,Wf,wc,wf,w7,00,2F,w9,00,00,46,0E\n68,00,00,we,w7,w9,00,00,w6,00,00,46,00\nd5,e6,00,wf,wb,w6,w9,w6,wd,wf,wf,68,00\n3B,4a,wf,wf,wb,wb,we,w9,we,3B,wf,d5,E6\n00,4c,wd,wf,wf,wf,w7,wc,wf,wf,wf,1E,4a\n\n#\n00,42,3D,00,0E,00,3D,00,0E,3B,00,00,4c\n75,86,0C,00,00,00,0C,00,00,00,00,1E,4c\n44,00,0E,wa,00,3B,00,00,00,00,00,0D,4c\n46,w7,w9,wf,00,00,00,2F,00,2F,00,00,4c\n46,w9,we,00,w7,w9,00,3B,00,00,0E,00,4c\n46,wc,wf,w7,0C,2F,w9,00,00,00,00,1E,4c\n46,00,0E,w9,00,00,w6,00,00,00,00,00,4c\n46,00,00,w6,w9,w6,wd,w7,w9,00,00,00,4c\n46,00,00,w9,we,00,3D,wb,w6,00,3D,wa,4c\n68,2F,00,wc,wf,w9,w6,00,wd,wf,wf,wf,4c\nd5,e7,3D,00,0E,wf,wb,00,we,00,wf,wf,4c\n00,4b,0C,00,00,wd,wf,wf,wf,wf,wf,w6,4c\n3D,4c,00,00,0E,3B,00,00,3D,00,00,00,42\n00,42,00,00,00,00,00,00,0C,00,00,75,S6\n75,86,00,00,3D,00,0E,00,00,3B,00,44,00\n44,00,00,00,00,00,00,2F,00,00,00,46,00\n\n#\n46,w7,wd,wb,we,wf,wb,00,0E,3B,00,46,00\n46,wb,we,w7,wd,wf,w7,00,00,00,00,68,00\n46,wf,wf,wb,we,wf,wf,wf,wb,00,00,d5,E6\n46,w6,wd,w7,wd,w6,wd,wf,w7,2F,00,00,4a\n46,w9,we,00,3D,wb,w6,wf,wb,00,0E,00,4c\n46,wc,wf,w9,w6,2F,wd,wf,w7,00,00,1E,4c\n46,we,wf,wf,wb,00,we,00,00,00,00,00,4c\n46,w5,w5,wd,wf,wf,wf,2F,00,00,00,00,4c\n46,00,00,00,3D,00,3D,3B,00,00,3D,00,4c\n68,2F,00,00,00,00,0C,00,00,00,0C,1E,4c\nd5,e7,3D,00,0E,00,0E,00,00,Wf,Wf,Wf,4c\n00,4b,0C,00,00,00,00,2F,00,Wf,W5,We,4c\n3D,4c,00,00,0E,3B,00,00,3D,Wf,Wa,Wf,42\n00,42,00,00,00,00,00,00,0C,Wf,W5,4175,S6\n75,86,00,00,3D,00,0E,00,00,3B,00,44,00\n44,00,00,00,00,00,00,2F,00,00,00,46,00\n\n#\n46,00,w6,wf,w3,00,3D,00,0E,3B,00,46,00\n46,w6,wd,wf,wb,00,0C,00,00,00,00,68,00\n46,w9,we,00,w7,w9,00,00,00,00,00,d5,S6\n46,wc,wf,w7,00,00,w9,2F,00,2F,00,00,4a\n46,3B,00,w9,3D,00,w6,3B,00,00,0E,00,4c\n68,00,00,w6,w9,w6,wd,w7,w9,00,00,1E,4c\nd5,e7,0E,w9,we,00,0E,wb,w6,00,00,wa,4c\n00,4b,00,wc,wf,w9,w6,2F,wd,wf,wf,wf,4c\n00,4c,00,00,3D,wf,wb,3B,we,00,wf,wf,4c\n00,42,00,00,00,wd,wf,wf,wf,wf,wf,w6,4c\n75,86,3D,00,0E,00,0E,00,00,00,1B,0D,4c\n44,00,0C,00,00,00,00,2F,00,00,00,00,4c\n46,00,wc,wf,w3,3B,00,00,3D,00,00,00,42\n46,wc,wf,wf,wb,00,00,00,0C,00,00,75,S6\n46,wc,wf,00,wf,wf,wb,00,00,3B,00,44,00\n46,00,wc,wf,wf,wf,w7,2F,00,00,00,46,00\n\n#\n46,Wf,W5,Wf,0E,00,3D,00,0E,3B,00,46,00\n46,Wf,Wa,W5,Wf,00,0C,00,00,00,00,68,00\n46,Wf,Wf,Wa,Wf,Wf,W2,00,00,00,00,d5,E6\n46,Wf,Wf,Wf,Wf,Wf,W1,2F,00,2F,00,00,4a\n68,3B,00,00,3D,00,00,3B,00,00,0E,00,42\nd5,e6,00,00,0C,2F,00,00,00,00,00,75,S6\n3D,4a,0E,00,00,00,0E,00,00,00,00,44,00\n00,4c,00,2F,00,00,00,2F,00,00,00,46,0E\n00,42,00,00,3D,00,3D,3B,00,00,3D,46,00\n75,86,00,00,00,00,0C,00,00,00,0C,68,00\n44,00,3D,00,0E,00,0E,00,00,00,1B,d5,E6\n46,00,0C,00,00,00,00,2F,00,00,00,00,4a\n46,wf,wb,70,d8,3B,00,00,70,d8,wf,wf,4c\n46,wf,wf,bb,b2,00,00,00,72,BB,wf,wf,4c\n46,w7,wd,bb,bb,00,0E,00,BB,BB,w7,wd,4c\n46,wb,we,bb,bb,00,00,2F,BB,BB,wb,we,4c\n\n#\n46,w7,wd,bb,72,00,3D,00,BB,BB,w7,wd,4c\n46,wb,we,67,6c,00,0C,00,BB,BB,wb,we,4c\n46,00,0E,00,00,3B,00,00,b2,BB,wf,wf,4c\n68,00,00,2F,00,00,00,2F,67,6c,wf,wf,42\nd5,eS,00,00,3D,00,00,3B,00,00,0E,75,S6\n00,d7,eg,00,0C,2F,00,00,00,00,4W,4w,00\n3D,dF,d6,e5,00,00,0E,00,00,7S,76,55,00\n00,00,4A,5A,00,00,00,2F,00,45,54,00,0E\n00,00,4Z,52,3D,00,3D,3B,00,S8,78,00,00\n00,7S,76,85,00,00,0C,00,00,fd,d6,1E,00\n0B,45,54,25,7f,95,a5,c5,ef,fe,4A,5A,00\n00,20,56,26,00,96,a6,c6,00,a1,2a,5c,0E\n3D,21,58,50,00,89,a8,c8,00,51,2b,5e,00\n00,90,a0,c0,e0,8a,aa,ca,ea,a3,c3,e3,0E\n3B,00,00,d2,e2,8c,ac,cc,ec,3B,00,3D,00\n00,00,00,00,00,8e,ae,ce,00,00,00,1E,00\n",
		abstract: !0
	}, {
		charmap: Q,
		stage: A
	}]),
	stageNum: 6,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		4,
		44,
		52,
		15,
		12,
		18,
		33,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: [64, 65]
}, Ge = "0,fan,y=42,count=5\n+70,fan,y=170,count=5\n+70,fan,y=42,count=5\n+70,fan,y=170,count=5\n\n+50,garun,y=60\n+0,garun,y=84,x=266\n+0,garun,y=108,x=276\n\n+50,garun,y=70\n+0,garun,y=94,x=266\n+0,garun,y=118,x=276\n\n+40,ruguru,y=60\n+2,ruguru,y=112\n+2,ruguru,y=162\n\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n# ducker up,down\n520,ducker,y=142,pow=1\n+2,ducker,y=41,rev=1\n\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n+40,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n+120,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n# zabu*3\n+50,zabu,x=176,count=3\n+20,zabu,x=176,count=3\n+20,zabu,x=176,count=3\n\n\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n# ducker\n+100,ducker,y=154,pow=1\n+20,ducker,y=38,rev=1\n\n#\n\n+80,ducker,y=154\n+20,ducker,y=38,rev=1,pow=1\n\n# ここに地上物など\n\n1084,garun,y=70,pow=1\n+0,garun,y=118,x=266,pow=1\n\n+40,garun,y=70,pow=1\n+0,garun,y=118,x=266,pow=1\n\n+100,ducker,y=154\n+20,ducker,y=38,rev=1\n\n+100,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n# zabu*3\n+30,zabu,x=176,count=3\n+20,zabu,x=176,count=3\n+20,zabu,x=176,count=3\n\n#\n\n1540,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+40,garun,y=70,pow=1\n+0,garun,y=118,x=266,pow=1\n\n+40,garun,y=70,pow=1\n+0,garun,y=118,x=266,pow=1\n\n+40,garun,y=70,pow=1\n+0,garun,y=118,x=266,pow=1\n\n+40,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+40,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n+70,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n+70,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n#\n\n2052,zabu,x=176,count=3\n\n+10,ducker,y=154\n+2,ducker,y=38,rev=1\n\n+60,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+60,ducker,y=154\n+2,ducker,y=38,rev=1\n\n+60,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+60,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+60,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n+60,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+20,zabu,x=176,count=3\n+20,zabu,x=176,count=3\n\n+40,ducker,y=154,pow=1\n+2,ducker,y=38,rev=1\n\n+40,ducker,y=154\n+2,ducker,y=38,rev=1,pow=1\n\n# garun\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n# garun\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n# jumper(down) 154\n+10,jumper,y=154\n\n# jumper(down)\n+60,jumper,y=154\n\n# garun\n+40,garun,y=70\n+0,garun,y=118,x=266\n# garun\n+40,garun,y=70\n+0,garun,y=118,x=266\n\n\n# 256(512-256)\n288,dee,y=42,rev=1\n+16,dee,y=42,rev=1\n+8,dee,y=140\n+16,dee,y=140\n\n+104,dee,y=58,rev=1,pow=1\n+16,dee,y=58,rev=1\n\n+42,dee,y=156\n+16,dee,y=156\n\n# 512\n680,dee,y=140\n+16,dee,y=140\n+40,dee,y=42,rev=1\n+16,dee,y=42,rev=1\n\n# 768\n1016,dee,y=42,rev=1\n+2,dee,y=156,pow=1\n\n# 1024\n1192,dee,y=140\n+16,dee,y=140\n+62,dee,y=42,rev=1\n+16,dee,y=42,rev=1\n\n# 1280\n1496,dee,y=124,pow=1\n+16,dee,y=42,rev=1,pow=1\n\n# 1536\n1704,dee,y=140\n+16,dee,y=140\n+40,dee,y=42,rev=1,pow=1\n+16,dee,y=42,rev=1,pow=1\n\n# 1792\n+128,dee,y=124,pow=1\n+2,dee,y=108,rev=1,pow=1\n+14,dee,y=124,pow=1\n+2,dee,y=108,rev=1,pow=1\n\n# 2048\n2120,dagum,y=40,rev=1\n+80,dagum,y=40,rev=1\n\n+80,dee,y=42,rev=1\n+136,dee,y=42,rev=1,pow=1\n+64,dee,y=42,rev=1\n\n# \n\n2816,*close\n+79,brain,index=3\n+1,brain,index=0\n+47,brain,index=4\n+1,brain,index=1\n+19,brain,index=2\n+4,brain,index=5\n3072,*wait,count=100,enemy=1\n\n# bb:1(80,43) db:1(88,59) ef:1(96,67) db:1(104,83)\n# fb:1(128,43) fd:1(128,59) fd:1(128,75)\n# bbH:1(171,43) dbH:1(163,59) efH:1(155,67) dbH:1(147,83)\n# dbV:1(103,115) efV:1(95,131) dbV:1(87,139) bbV:1(79,155)\n# fdV:1(127,123) fdV:1(127,139) fbV:1(127,155)\n# dbHV:1(151,115) efHV:1(159,131) dbHV:1(167,139) bbHV:1(175,155)\n# 6frame消える,26frame見える\n", $ = "#\n00,00,00000000\n0C,00,3c000000\n1C,00,003c0000\n3D,10,0000003d\n0E,10,3e000000\n1E,10,003e0000\n3B,00,0000003b\n0B,00,3b000000\n2F,10,00003f00\n1B,00,003b0000\n0F,10,3f000000\n0D,00,3d000000\n\n# 背景\noo,20,00000000\n22,00,22000000\n0010,20,00002100\n2000,20,22000000\n0020,20,00002200\n0022,20,00002222\n00O0,20,00002000\nOO00,00,20200000\n00OO,20,00002020\nO0O0,20,20002000\n1000,20,21000000\n1111,20,21212121\n\n# 壁\n0002,28,000000e2\n002e,2c,0000e2fe\n00b0,24,0000fb00\n00d0,2c,0000fde0\n00de,2c,0000fdfe\n00ed,2c,0000fefd\n01de,2c,0021fdfe\n0809,2a,00f800f9\n0861,2e,00f8f6e1\n08d1,2e,00f8fde1\n0908,2a,00f900f8\n0a00,22,00fa0000\nf000,21,f0000000\n\n1010,25,f100f100\n1020,25,f100f200\n10cd,2d,f100fcfd\n\n2010,25,f200f100\n20c6,2d,f200fcf6\n20cd,2d,f200fcfd\n20ce,2d,f200fcfe\n\n3333,3f,e3e3e3e3\n33ee,3f,e3e3eeee\n3420,27,f3f4f200\n34ef,3f,e3e4eeef\n3535,3f,e3e5e3e5\n35ee,3f,e3e5eeee\n35ef,3f,e3e5eeef\n3620,2e,f3f6f200\n36ef,3f,e3e6eeef\n373b,3f,e3e7e3eb\n3d3d,3f,e3ede3ed\n3d48,3f,e3ede4e8\n3d4d,3f,e3ede4ed\n3ded,3f,e3edeeed\n3dfd,3f,e3edefed\n\n4433,3f,e4e4e3e3\n4500,23,f4f50000\n4536,3f,e4e5e3e6\n4545,3f,e4e5e4e5\n457a,3f,e4e5e7ea\n45ef,3f,e4e5eeef\n4600,23,f4f60000\n4648,3f,e4e6e4e8\n4708,2b,f4f700f8\n473d,3f,e4e7e3ed\n474d,3f,e4e7e4ed\n477d,3f,e4e7e7ed\n4a4d,3f,e4eae4ed\n4d4b,3f,e4ede4eb\n4ded,3f,e4edeeed\n\n535e,3f,e5e3e5de\n536f,3f,e5e3e6ef\n53ee,3f,e5e3eeee\n5400,23,f5f40000\n54ee,3f,e5e4eeee\n54fe,3f,e5e4efee\n5555,3f,e5e5e5e5\n5596,3f,e5e5e9e6\n55ae,3f,e5e5eaee\n55e9,3f,e5e5eee9\n55ee,3f,e5e5eeee\n55f9,3f,e5e5efe9\n55fe,3f,e5e5efee\n575b,3f,e5e7e5eb\n5d58,3f,e5ede5e8\n\n6708,2b,f6f700f8\n6c77,3f,e6ece7e7\n6c6f,3f,e6ece6ef\n6d5b,3f,e6ede5eb\n6e9a,3f,e6eee9ea\n6f4a,3f,e6efe4ea\n6ffe,3f,e6efefee\n\n73b3,3f,e7e3ebe3\n74d3,3f,e7e4ede3\n74d4,3f,e7e4ede4\n74d7,3f,e7e4ede7\n77bb,3f,e7e7ebeb\n77dd,3f,e7e7eded\n\n807f,2d,f800c7ff\n8090,25,f800f900\n8e55,3f,e8eee5e5\n8f77,3f,e8dfe7e7\n8fff,3f,e8dfefdf\n\n93b3,3f,e9e3ebe3\n94d4,3f,e9e4ede4\n9dbb,3f,e9edebeb\n\naeb5,3f,eaeeebe5\naeee,3f,eaeeeeee\nafd4,3f,eaefede4\n\nbb69,3f,ebebe6e9\nbbaf,3f,ebebeadf\nbd5b,3f,ebede5eb\n\nc555,3f,ece5e5e5\nc74b,3f,ece7e4eb\ncdec,3f,ecedeeec\n\nd3d3,3f,ede3ede3\nd3d4,3f,ede3ede4\nd3df,3f,ede3edef\nd4b3,3f,ede4ebe3\nd4b4,3f,ede4ebe4\nd4de,3f,ede4edee\nd58e,3f,ede5e8ee\nd5de,3f,ede5edee\nd6b5,3f,ede6ebe5\nd88e,3f,ede8e8ee\ndacd,3f,edeaeced\ndd8c,3f,edede8ec\nddcb,3f,ededeceb\nddbb,3f,ededebeb\ndddd,3f,edededed\nddDD,3f,ededdddd\ndeb5,3f,edeeebe5\nded4,3f,edeeede4\nded5,3f,edeeede5\ndeda,3f,edeeedea\n\ne97d,3f,eee9e7ed\ne9cd,3f,eee9dcdd\ne9ee,3f,eee9eeee\ned4d,3f,eeede4ed\ned5b,3f,eeede5eb\ned5d,3f,eeede5ed\ned9d,3f,eeede9ed\nee35,3f,eeeee3e5\neeec,3f,eeeeeeec\neeee,3f,eeeeeeee\neeef,3f,eeeeeeef\nef33,3f,eeefe3e3\nef34,3f,eeefe3e4\nefee,3f,eeefeeee\n\nf6ee,3f,dfe6eeee\nf7ec,3f,dfe7eeec\nf94d,3f,efe9e4ed\nf95d,3f,efe9e5ed\nfd5b,3f,efede5eb\nfe45,3f,efeee4e5\nff94,3f,efdfe9e4\nffef,3f,efdfeeef\n\n# シャッター 上:c4(2), 下:c2(2)\n# しまっている c5, c3 20frameで半分\n\n# ブレイン\n53,38,00000053\n58,3f,58596869\n78,33,78790000\n\n50,3e,0050bd67\n5a,3f,5a5b6a6b\n7a,3f,7a7b7071\n\n51,3f,51526023\n5c,3f,5c5d6c6d\n7c,3f,7c7d7273\n75,33,75760000\n\n77,34,00007700\n5e,3f,5e5f6e6f\n7e,37,7e7f7400\n", Ke = {
	checkPoint: [
		{
			progress: 0,
			romIndex: 3
		},
		{
			progress: 512,
			romIndex: 3
		},
		{
			progress: 1024,
			romIndex: 3,
			x: 72,
			y: 96
		},
		{
			progress: 1536,
			romIndex: 3
		},
		{
			progress: 2048,
			romIndex: 3,
			x: 40,
			y: 112
		}
	],
	eventList: V(Ge),
	blockList: h([{
		charmap: $,
		stage: "[32]\n0809,0a00,00,00,00,2000,00,00,0020,00,002e,8090,807f\n77bb,4708,0a00,00,00,00,00,00,00,00,00de,457a,ddbb\n73b3,4545,4500,00,00,0010,00,0010,00,00,00de,77dd,ddbb\n373b,4545,4500,00,00,00,00,00,00,0002,08d1,54fe,535e\nd58e,3535,4500,00O0,22,2000,00,00O0,22,00de,536f,54ee,535e\n5596,d6b5,4600,00OO,00,00,00,00OO,00,00de,53ee,54ee,535e\n34ef,ef33,4500,00,00,2000,00,00,0020,00de,53ee,55fe,5555\n3ded,ed5b,4708,0a00,00,00,00,00,00,00de,6e9a,dddd,ddDD\n34ef,ef34,73b3,4500,00,0010,00,0010,00,00de,f7ec,54ee,535e\n35ee,ee35,aeb5,4500,00,00,00,00,00,00de,77bb,54ee,535e\nd5de,ded5,c555,4500,00,0010,00,0010,00,00de,575b,54ee,535e\nd5de,ded5,8e55,4500,00,00,00,00,00,00de,77bb,54ee,535e\n34ef,ef34,93b3,4500,00,00O0,2000,0020,2000,00b0,20cd,55f9,5d58\n35ee,ee35,77bb,4500,00,00OO,00,00OO,00,00,00ed,4536,36ef\n34ef,ef34,3420,f000,00,2000,00,00,0020,00,00de,35ef,efee\n35ee,ee35,5400,00,00,00,00,00,00,00,00d0,35ee,eeee\n\n#\n34ef,ef33,4500,00,00,0010,00,00,0010,00,00de,35ef,eeef\n3ded,ed5b,4708,0a00,00,00,00,00,00OO,0002,08d1,35ee,f6ee\n55ee,e97d,bd5b,4500,00,2000,0020,00,00,00de,77bb,35ef,eeef\nddcb,55ae,d4b3,4500,00,00,00,00,0002,08d1,4433,35ee,f6ee\n3d48,55f9,5d58,4600,00,0010,00,00,00de,77dd,ddbb,55ee,eeee\n55ee,4536,36ef,4708,0a00,00,00,00,00d0,54fe,535e,53ee,eeee\n34ef,35ef,efee,3535,4500,2000,0020,00,00de,33ee,477d,dddd,cdec\n35ee,35ee,eeee,d6b5,4600,00,00,00,00de,33ee,74d7,dddd,d88e\n55ee,35ef,eeef,ef33,4500,0010,00,00,00de,55f9,5d58,35ef,efee\nddcb,35ee,f6ee,ed5b,4500,00,00,00,00de,4536,36ef,35ee,eeee\nd5de,dacd,eeec,3420,f000,2000,0020,00,00b0,20ce,f7ec,55ee,eeee\nd5de,ded5,c74b,5400,00,00,00,00,00,00de,77bb,53ee,eeee\nd58e,ef34,3420,f000,00,0010,00,0010,00,00de,575b,35ef,efee\n5596,ee35,5400,00,00,00,00,00,00,00de,77bb,35ee,eeee\n34ef,ef33,4500,00O0,22,0010,00,00,0010,00b0,20cd,45ef,e9cd\n3ded,ed5b,4500,0022,00,00,00,00,00OO,00,00ed,54ee,77bb\n\n# \n55e9,9dbb,4500,00,00,2000,0020,00,00,00,00de,54ee,535e\n3333,5555,4500,00,00,00,00,00,00,00,00de,54ee,535e\n73b3,4545,4500,00O0,22,00,00,00O0,22,00,00de,54ee,535e\n373b,4545,4500,00OO,00,00,00,00OO,00,00,00de,54ee,535e\nd58e,3535,4500,2000,00,00,00,00,0020,00,00de,55f9,5d58\n5596,d6b5,4600,00,00,00,00,00,00,00,00de,4536,36ef\n34ef,ef33,4500,00,00,0010,00,00,0010,00,00de,35ef,efee\n3ded,ed5b,4708,0a00,00,00,00,00,00OO,00,00d0,35ee,eeee\n34ef,ef34,73b3,4500,00,0010,00,00,00,00,00de,35ef,eeef\n35ee,ee35,aeb5,4500,00,00,00,0002,0809,0809,08d1,35ee,f6ee\nd5de,ded5,c555,4500,00,2000,0020,00de,575b,77dd,ddbb,35ef,eeef\nd5de,ded5,8e55,4500,00,00,00,00de,77bb,54fe,535e,35ee,f6ee\n34ef,ef34,93b3,4500,00,0010,00,00b0,20cd,55f9,5d58,45ef,e9cd\n35ee,ee35,77bb,4500,00,00,00,00,00ed,4536,36ef,54ee,77bb\nd5de,ef34,3420,f000,00,2000,0020,00,00b0,1020,10cd,55f9,5d58\nd5de,ee35,5400,00,00,00,00,00,00,00,00ed,4536,36ef\n\n#\n34ef,ef33,4500,00,00,0010,00,00,0010,00,00de,35ef,eeef\n3ded,ed5b,4708,0a00,00,00,00,00,00OO,0002,08d1,35ee,f6ee\n55ee,e97d,bd5b,4500,00,2000,0020,00,00,00de,77bb,35ef,eeef\nddcb,55ae,d4b3,4500,00,00,00,00,0002,08d1,4433,35ee,f6ee\n3d48,55f9,5d58,4600,00,0010,00,00,00de,77dd,ddbb,55ee,eeee\n55ee,4536,36ef,4708,0a00,00,00,00,00d0,54fe,535e,53ee,eeee\n34ef,35ef,efee,3535,4500,2000,0020,00,00de,33ee,477d,dddd,cdec\n35ee,35ee,eeee,d6b5,4600,00,00,00,00de,33ee,74d7,dddd,d88e\n55ee,35ef,eeef,ef33,4500,0010,00,00,00de,55f9,5d58,35ef,efee\nddcb,35ee,f6ee,ed5b,4500,00,00,00,00de,4536,36ef,35ee,eeee\nd5de,dacd,eeec,3420,f000,2000,0020,00,00b0,20ce,f7ec,55ee,eeee\nd5de,ded5,c74b,5400,00,00,00,00,00,00de,77bb,53ee,eeee\nd58e,ef34,3420,f000,00,0010,00,0010,00,00de,575b,35ef,efee\n5596,ee35,5400,00,00,00,00,00,00,00de,77bb,35ee,eeee\n34ef,ef33,4500,00O0,22,0010,00,00,0010,00b0,20cd,45ef,e9cd\n3ded,ed5b,4500,0022,00,00,00,00,00OO,00,00ed,54ee,77bb\n\n# \n55e9,9dbb,4500,00,00,2000,0020,00,00,00,00de,54ee,535e\n3333,5555,4500,00,00,00,00,00,00,00,00de,54ee,535e\n73b3,4545,4500,00O0,22,00,00,00O0,22,00,00de,54ee,535e\n373b,4545,4500,00OO,00,00,00,00OO,00,00,00de,54ee,535e\nd58e,3535,4500,2000,00,00,00,00,0020,00,00de,55f9,5d58\n5596,d6b5,4600,00,00,00,00,00,00,00,00de,4536,36ef\n34ef,ef33,4500,00,00,0010,00,00,0010,00,00de,35ef,efee\n3ded,ed5b,4708,0a00,00,00,00,00,00OO,00,00d0,35ee,eeee\n34ef,ef34,73b3,4500,00,0010,00,00,00,00,00de,35ef,eeef\n35ee,ee35,aeb5,4500,00,00,00,0002,0809,0809,08d1,35ee,f6ee\nd5de,ded5,c555,4500,00,2000,0020,00de,575b,77dd,ddbb,35ef,eeef\nd5de,ded5,8e55,4500,00,00,00,00de,77bb,54fe,535e,35ee,f6ee\n34ef,ef34,93b3,4500,00,0010,00,00b0,20cd,55f9,5d58,45ef,e9cd\n35ee,ee35,77bb,4500,00,00,00,00,00ed,4536,36ef,54ee,77bb\nd5de,ef34,3420,f000,00,2000,0020,00,00b0,1020,10cd,55f9,5d58\nd5de,ee35,5400,00,00,00,00,00,00,00,00ed,4536,36ef\n\n#\n34ef,ef33,4500,00,00,0010,00,00,0010,00,00de,35ef,eeef\n3ded,ed5b,4708,0a00,00,00,00,00,00OO,0002,08d1,35ee,f6ee\n55ee,e97d,bd5b,4500,00,2000,0020,00,00,00de,77bb,35ef,eeef\nddcb,55ae,d4b3,4500,00,00,00,00,0002,08d1,4433,35ee,f6ee\n3d48,55f9,5d58,4600,00,0010,00,00,00de,77dd,ddbb,55ee,eeee\n55ee,4536,36ef,4708,0a00,00,00,00,00d0,54fe,535e,53ee,eeee\n34ef,35ef,efee,3535,4500,2000,0020,00,00de,33ee,477d,dddd,cdec\n35ee,35ee,eeee,d6b5,4600,00,00,00,00de,33ee,74d7,dddd,d88e\n55ee,35ef,eeef,ef33,4500,0010,00,00,00de,55f9,5d58,35ef,efee\nddcb,35ee,f6ee,ed5b,4500,00,00,00,00de,4536,36ef,35ee,eeee\nd5de,dacd,eeec,3420,f000,2000,0020,00,00b0,20ce,f7ec,55ee,eeee\nd5de,ded5,c74b,5400,00,00,00,00,00,00de,77bb,53ee,eeee\nd58e,ef34,3420,f000,00,0010,00,0010,00,00de,575b,35ef,efee\n5596,ee35,5400,00,00,00,00,00,00,00de,77bb,35ee,eeee\n34ef,ef33,4500,00O0,22,0010,00,00,0010,00b0,20cd,45ef,e9cd\n3ded,ed5b,4500,0022,00,00,00,00,00OO,00,00ed,54ee,77bb\n\n#\n34ef,ef33,4500,00,00,00,00,2000,0020,00,00de,55f9,5d58\n3ded,ed5b,4708,0908,0908,0a00,00,00,00,0002,08d1,4536,36ef\n34ef,ef34,73b3,77dd,ddbb,4500,00,00,00,00de,77bb,45ef,e9cd\n35ee,ee35,aeb5,54fe,535e,4500,00,00,0002,08d1,4433,54ee,77bb\nd5de,ded5,c555,54ee,535e,4600,00,O0O0,00de,474d,3d3d,4ded,6c6f\nd5de,ded5,8e55,54ee,535e,4708,0a00,1111,01de,74d4,d3d3,d4de,8fff\n6ffe,f94d,ed4d,3dfd,3d3d,4d4b,4500,O0O0,00de,474d,3d3d,4ded,6c6f\nff94,d3d4,ded4,d3df,d3d3,d4b4,4500,1111,01de,74d4,d3d3,d4de,8fff\n6f4a,3d4d,ed4d,3dfd,3d3d,4d4b,4500,O0O0,00de,474d,3d3d,4ded,6c6f\nffef,afd4,ded4,d3df,d3d3,d4b4,4500,1111,01de,74d4,d3d3,d4de,8fff\n34ef,ef34,73b3,3420,1020,1010,f000,00,00b0,1020,10cd,54ee,535e\n35ee,ee35,aeb5,5400,00,00,00,00,00,00,00ed,54ee,535e\nd5de,ded5,c555,4500,00,00O0,22,00O0,22,00,00de,54ee,535e\nd5de,ded5,8e55,4500,00,00OO,00,00OO,00,00,00d0,54ee,535e\n34ef,ef34,93b3,4500,00,1000,00,00,00,00,00de,55f9,5d58\n35ee,ee35,77bb,4500,00,OO00,00,00,00OO,00,00de,4536,36ef\n\n#\n55e9,ed5d,6d5b,4500,00,00,00,00O0,22,00,00de,35ef,eeef\n3333,f95d,fd5b,4708,0908,0a00,00,00OO,00,0002,08d1,35ee,f6ee\n6f4a,3d4d,ed4d,3d3d,4d4b,4500,00,2000,0020,00de,77bb,35ef,eeef\nffef,afd4,ded4,d3d3,d4b4,4500,00,00,00,00de,4433,35ee,f6ee\n73b3,ef34,3420,1020,1020,f000,00,00O0,22,00b0,20cd,45ef,e9cd\n373b,ee35,5400,00,00,00,00,00OO,00,00,00ed,54ee,77bb\n73b3,fe45,6708,0908,0908,0a00,00,00,0010,0002,0861,aeee,d4b4\n373b,94d4,8f77,bbaf,d4b4,4500,00,00,00OO,00de,473d,ed9d,dd8c\nd58e,4a4d,6c77,bb69,4d4b,4500,00,1000,00,00de,74d3,deda,dd8c\n5596,deb5,3620,1020,1020,f000,00,OO00,00,00b0,20c6,e9ee,4648\n34ef,ef33,4500,00,00,00,00,2000,0020,00,00de,35ef,eeef\n3ded,ed5b,4708,0908,0908,0a00,00,00,00,0002,08d1,35ee,f6ee\n6f4a,3d4d,ed4d,3d3d,4d4b,4500,00,1000,00,00de,575b,35ef,efee\nffef,afd4,ded4,d3d3,d4b4,4500,00,OO00,00,00de,77bb,35ee,eeee\n34ef,ef34,3420,1020,1020,f000,00,2000,0020,00b0,20cd,45ef,e9cd\n35ee,ee35,5400,00,00,00,00,00,00,00,00ed,54ee,77bb\n\n#\n34ef,ef34,4500,0010,00,00,00,00O0,22,O0O0,00de,35ef,eeef\n35ee,ee35,4500,00,00,00,00,00OO,00,1111,01de,35ee,f6ee\n34ef,ef33,4500,2000,0020,00,00,00,00,00,00de,35ef,eeef\n3ded,ed5b,4500,00,00,00,00,00,00,00,00de,35ee,f6ee\n55e9,9dbb,4500,0010,00,00,00,2000,00,O0O0,00de,45ef,e9cd\n3333,5555,4500,00,00,00,00,00,00,1111,01de,54ee,77bb\n73b3,4545,4500,00O0,22,1000,00,00O0,22,00,00de,54ee,535e\n373b,4545,4500,00OO,00,OO00,00,00OO,00,00,00de,54ee,535e\n73b3,4545,4500,2000,0020,00,00,1000,00,00,00de,54ee,535e\n373b,4545,4500,00,00,00,00,OO00,00,00,00de,54ee,535e\n73b3,4545,4500,00,00,0010,00,00,00,O0O0,00de,54ee,535e\n373b,4545,4500,00,00,00,00,00,00,1111,01de,54ee,535e\nd58e,3535,4500,00O0,22,00,00,1000,00,00,00de,55f9,5d58\n5596,d6b5,4600,00OO,00,00,00,00OO,00,00,00d0,4536,36ef\n34ef,ef33,4500,1000,00,2000,00,00,0020,00,00de,35ef,eeef\n3ded,ed5b,4500,OO00,00,00,00,00,00,00,00de,35ee,f6ee\n\n#\n34ef,ef33,4500,00,00,00O0,22,00O0,22,00,00de,35ef,eeef\n3ded,ed5b,4500,00,00,00OO,00,00OO,00,00,00de,35ee,f6ee\n34ef,ef34,4500,00O0,22,2000,0020,00,00,O0O0,00de,45ef,e9cd\n35ee,ee35,4500,00OO,00,00,00,00,00,1111,01de,54ee,77bb\n55e9,9dbb,4500,00,00,0010,00,00,0020,00,00de,77dd,ddbb\n3333,5555,4500,00,00,00,00,00,00,00,00de,54fe,535e\n73b3,4545,4500,00O0,22,1000,00,00O0,00,00,00de,77dd,ddbb\n373b,4545,4500,00OO,00,OO00,00,00OO,00,00,00de,54fe,535e\nd58e,3535,4500,00,00,1000,00,00,0010,00,00de,77dd,ddbb\n5596,d6b5,4600,00,00,OO00,00,00,00OO,00,00d0,54fe,535e\n34ef,ef33,4500,00,00,0010,00,00,00,00,00de,54ee,535e\n3ded,ed5b,4708,0809,0a00,00,00,0002,0809,0809,08d1,54ee,535e\n6f4a,3d4d,ed4d,4d4b,4500,2000,0020,00de,77bb,474d,3d3d,4ded,6c6f\nffef,afd4,ded4,d4b4,4500,oo,oo,00de,4433,74d4,d3d3,d4de,8fff\n34ef,ef34,3420,1010,f000,00O0,22,00b0,2010,1020,10cd,55f9,5d58\n35ee,ee35,5400,00,00,00OO,00,00,00,00,00ed,4536,36ef\n\n#\n34ef,ef34,4500,0010,00,00,00,00O0,22,O0O0,00de,35ef,eeef\n35ee,ee35,4500,00,00,00,00,00OO,00,1111,01de,35ee,f6ee\n34ef,ef33,4500,2000,0020,00,00,00,00,00,00de,35ef,eeef\n3ded,ed5b,4500,00,00,00,00,00,00,00,00de,35ee,f6ee\n55e9,9dbb,4500,0010,00,00,00,2000,00,O0O0,00de,45ef,e9cd\n3333,5555,4500,00,00,00,00,00,00,1111,01de,54ee,77bb\n73b3,4545,4500,00O0,22,53,58,78,22,00,00de,54ee,535e\n373b,4545,4500,00OO,00,50,5a,7a,00,00,00de,54ee,535e\n73b3,4545,4500,2000,0020,51,5c,7c,75,00,00de,54ee,535e\n373b,4545,4500,00,00,77,5e,7e,00,00,00de,54ee,535e\n73b3,4545,4500,00,00,0010,00,00,00,O0O0,00de,54ee,535e\n373b,4545,4500,00,00,00,00,00,00,1111,01de,54ee,535e\nd58e,3535,4500,00O0,22,00,00,1000,00,00,00de,55f9,5d58\n5596,d6b5,4600,00OO,00,00,00,00OO,00,00,00d0,4536,36ef\n34ef,ef33,4500,1000,00,2000,00,00,0020,00,00de,35ef,eeef\n3ded,ed5b,4500,OO00,00,00,00,00,00,00,00de,35ee,f6ee\n\n# クリア後\n# d6:2(116,128), bf:2(124,128), d6H:2(132,128)\n# bd:2(116,144), dd:2(124,144) bdH:2(132,144)\n\n# 01:3(165,136) 6frame (166,136) (167,136) (168,136) (169,136) (170,136)* (172,136) (174,136)\n# (177,135) (180,134) \n# ca:0(182,131) (182,127)\n# 60?:0(182,123) c8:0(180,117)\n# 2a:0(174,111)-2c:0(182,111)-28:1(184,123)\n# 2a:0(166,106)-2c:0(174,106)-28:1(176,118)\n# 24:0(157,102)-26:0(165,102)-28:1(172,115)\n# 24:0(147,97)-26:0(155,97)-28:1(162,110)\n# 14?:0(135,92)-54:0(143,96)-56:0(151,92)-18:1(157,105)\n# 1a:0(121,87)-54:0(129,91)-56:0(137,87)-18:1(143,100)\n# 64:0(105,82)-12:0(113,87)-14:0(121,86)-16:2(124,82)-18:1(130,94)\n# 64:0(89,78)-12:0(97,83)-14:0(105,82)-16:0(108,78)-18:1(114,90)\n# 64:0(72,73)-..\n\n# 48:0(49,69)-4a:0(57,73)-4c:0(65,69)-4e:0(65,85)-40:0(73,61)-42:0(73,77)-44:1(81,77)-46:1(89,77)\n# 48:0(26,65)..\n# 48:0(0,62)..\n\n# 爆発\n# 62:1(116,128) d8:1(124,128) 62H:1(132,128)\n# 2e:1(116,144) da:1(124,144) 2eH:1(132,144) frame=5\n# \n# 87:1(116,128),8b:1,22:1,93:1\n# 89:1(116,144),8d:1,91:1,95:1\n#\n# a7:1(108,120),ab:1,ab:1,91H:1,9f:1,a3:1\n# 97:1(108,136),8d:1,8dH:1,8d:1,8dH:1,95:1\n# 99:1(108,152),9d:1,8d:1,91:1,95:1,93H:1\n#\n# 97:1(116,128),9b:1,9f:1,a3:1\n# 99:1(116,144),9d:1,a1:1,a5:1\n#\n# a8:1(120,128),ab:1,af:1\n# a9:1(120,144),ad:1,b1:1\n#\n# b3:1(124,136),b5:1\n#\n# (12,22) KANGEKI!\n# (7,24) LET'S GO NEXT ZONE\n# 少し後で (11,16) BONUS 100000\n",
		abstract: !0
	}, {
		charmap: $,
		stage: A
	}]),
	stageNum: 7,
	palette: [
		15,
		18,
		48,
		15,
		15,
		39,
		48,
		15,
		15,
		33,
		43,
		37,
		15,
		6,
		23,
		54,
		15,
		12,
		38,
		48,
		15,
		12,
		44,
		48,
		15,
		33,
		38,
		48,
		15,
		6,
		38,
		48
	],
	brokenList: []
}, qe = "[CHR1] CH16\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0001000000000000\n0002100000000000\n0012100000100200\n0022210000202100\n0022110101202120\n0221110212121210\n0122111211121110\n0000000000000000\n0000000000000000\n0000002000000000\n0100021000102000\n1100021100102100\n2110112100122100\n2120221201122110\n1110212201022111\n\n0221111221122211\n2222112211222121\n2211112111221221\n2221122211122211\n2111122111212111\n1211012111121211\n0111021101111111\n0011001100011111\n1111212101221111\n1102112101222211\n2211211212221211\n1202112212211211\n1122111112222111\n2121111201221210\n1211111100121110\n0001111000011100\n\n0122111211121110\n0221110212121210\n0022110101202120\n0022210000202100\n0012100000100200\n0002100000000000\n0001000000000000\n0000000000000000\n1110212201022111\n2120221201122110\n2110112100122100\n1100021100102100\n0100021000002000\n0000002000000000\n0000000000000000\n0000000000000000\n\n0011001100011111\n0111021101111111\n1211012111121211\n2111122111212111\n2221122211122211\n2211112111221221\n2222112211222121\n0221111221122211\n0001111000011100\n1211111100121110\n2121111201221210\n1122111112222111\n1202112212211211\n2211211212221211\n1102112101222211\n1111212101221111\n\n1112200000000000\n2111220002222200\n2211122022000220\n1221212000002220\n1121221100222200\n1001221102222000\n0000022022200000\n0000000022222220\n0000000000000000\n0002200010000000\n0022200012200002\n0002200011330011\n0002200012221111\n0002200012311112\n0002200011231112\n0222222011123112\n\n0000000000000000\n3100000110000000\n3221001111100000\n2222122121110000\n2221112112211100\n1111111211121110\n1111111211111110\n1111111111111111\n0000000000000000\n3000000300001100\n3320003100012211\n3321021100011322\n2232111100001232\n2221111100001233\n2231111100000122\n2111111100000022\n\n0000000033333333\n0000001233333333\n0001112333333333\n0111112333333333\n1111122233333333\n1111121233333333\n2111111233333333\n2211111233333333\n0000000000000000\n0000022000000000\n1001221100100000\n1121221100000000\n1221212000000000\n2211122000000000\n2111220000000000\n1112200000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000001000000\n0000100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000001000010000\n0000000000000000\n\n0011110022222232\n0122111022232223\n0121111022223222\n0111111022223232\n0011110022223232\n0000000022223222\n0000000032222323\n0000000032222223\n2223222223222222\n2222322222322222\n2222232232232222\n2222223233232222\n2222223223233222\n2222223323223222\n2222222322223222\n2222222222323322\n\n2223322211111122\n2222332221111122\n2232232221111112\n2222233211111112\n2222223211111112\n2223222311111112\n2222322211111111\n2232332211111111\n2222222122222221\n2222212112222211\n2222111122222111\n2222111122222111\n2222111122221111\n2221111122221111\n2221111121221111\n2222111121211111\n\n1111111211111110\n1111112211111100\n1111121111111000\n1111111111110000\n1111221111100000\n1111211111000000\n1112111111000000\n1112111110000000\n1111111102222222\n1111111100222222\n1111222100222222\n1122111100022222\n1211111100002222\n1111111100002222\n1111111100000222\n1122111100000022\n\n3232222333233322\n2233222333233322\n2233222233323322\n2233322233332322\n2223322233332322\n2222323233333232\n2222333233333232\n2222233233333322\n2223322322221111\n2222332222121111\n2222333222112111\n2222332222111221\n2222232221111121\n3222232222111111\n3322232322111111\n2322222222111111\n\n1111111211111111\n1111111211111110\n1111111211121100\n1111111112211000\n1111111121110000\n1221111111100000\n1222222111000000\n1222112220000000\n2111111122222233\n2221111122222223\n2221111122222223\n2222111102222223\n1222111102222222\n1222111100222222\n1122211100022222\n2221111110002222\n\n3332222222211111\n2333222222122112\n2233222212212122\n2233322212221222\n2233323221222222\n2223323222211122\n2223333322122111\n2222333332122111\n3333222321222222\n3333322222222222\n3333332222222221\n2333333222122211\n2223333211122111\n2223333211221111\n3222333312211111\n2322333322111111\n\n2111122222223222\n2111221022333222\n1122111022332222\n2222110023222222\n2221110022222322\n2211100022223233\n2111100022223332\n1111000022233322\n2222222222222222\n0022222222222233\n0000222222222232\n0000022233222222\n0000000233222222\n0000000232222222\n0000000022222233\n0000000022233332\n\n3222222222222221\n3233223222222222\n2333322222222222\n2333322322222222\n3333222322222222\n3332233322222222\n3333232222222222\n2222222222222221\n2233322211222121\n2332222211122212\n3322222211112211\n3322222211111221\n3222222211111121\n2222222211111112\n2222222211111112\n2222222211111111\n\n0000000000000000\n3300333000000000\n2222223300000000\n2222222200000000\n2222222200000000\n3333333300000000\n0000000000000000\n0000000000000000\n0000002200000000\n0000012200000000\n0000123300000000\n0000123200000000\n0001132200000000\n0001221100000000\n0000110000000000\n0000000000000000\n\n0000000000000000\n0000000022222200\n0000000022000220\n0000000022000220\n0000000022000220\n0000000022222200\n0000000022000000\n0000000022000000\n0000000022111112\n0000000021111112\n0000000011111212\n0000000011111222\n0000000001111123\n0000000000011123\n0000000000000012\n0000000000000000\n\n0000000022233322\n0000000022223332\n0000000022223233\n0000000022222322\n0000000023222222\n0000000022332222\n0000000022333222\n0000000022223222\n0000000022233332\n0000000022222233\n0000000032222222\n0000000033222222\n0000000033222222\n0000000022222232\n0000000022222233\n0000000022222222\n\n2222222222222221\n3333232222222222\n3332233322222222\n3333222322222222\n2333322322222222\n2333322222222222\n3233223222222222\n3222222222222221\n2222222211111111\n2222222211111112\n2222222211111112\n3222222211111121\n3322222211111221\n3322222211112211\n2332222211122212\n2233322211222121\n\n0222222222233223\n0022222222223322\n0001222222221332\n0000122222221122\n0000112222220112\n0000011222000001\n0000000100000000\n0000000000000000\n3232223333233322\n2233222333233322\n2233222233323322\n2223311233332222\n2212222133322220\n2101223233220000\n2000013302000000\n0000000000000000\n\n2211111211123112\n2111111211231112\n1111121212311112\n1100122212221111\n0000012311330011\n0000002312200002\n0000000210000000\n0000000000000000\n1111221111111111\n1121222111111112\n2111112111111112\n2211111122211121\n2211111122221221\n2220011232210011\n3000000231000001\n0000000000000000\n\n2111111100000000\n2231111100000001\n2221111100000112\n2232111100001122\n3321021100001222\n3320003100012222\n3000000300222222\n0000000002222222\n1111111100000000\n1111111020000133\n1112111021012232\n1221110022122221\n2111000022233112\n1110000022332222\n1000000022332223\n0000000032322233\n\n0000000000000000\n0000000000000002\n2200000100000023\n2222011200000123\n2222112211001222\n2222133211111212\n2222332221111112\n2223322322111112\n0000000000000000\n0200000030000002\n3322000022200112\n3332222022111111\n3333222222111111\n3332332221111121\n3323332211212221\n3323332211112211\n\n0000000000000000\n0000000000000000\n0000000200000002\n0000002200000022\n0000022200000222\n0000223200000222\n0002232200002222\n0002222200022222\n0000000000223222\n0000000002223222\n2100000022232222\n2111000022222222\n1111110022322221\n1111111022322221\n2221111133322221\n2222221133322321\n\n1111111100022222\n2111112100222222\n2221112200222222\n2212112202222222\n2222211202222222\n1111221202222222\n1111111222222223\n1111121122222232\n1000000033322221\n1100000033222221\n1100000033222221\n1110000032223221\n1110000032223211\n1111000032222211\n1111000022232211\n1111100032332211\n\n1111111100000000\n1111111100000000\n1111111110000000\n1111111111000000\n1111111111100000\n1111111111110000\n1111111111110000\n1111111111111000\n2111111000000002\n2211111100000002\n1221111100000022\n1122111100000022\n1122211100000222\n1112221100000222\n1112222100002222\n1111112200002223\n\n2222222211122221\n2222222211122222\n2223222311112222\n2223222311112221\n2233222311112221\n2232222312111122\n2332223322211111\n3322223322221111\n3322211112111111\n3222211112211111\n3222211111111111\n3222211111111111\n3222111111111111\n2222111111111112\n2222111111111111\n2222111111111111\n\n1121100000022222\n1111100000022223\n1211110000222223\n1121110002222232\n1112110022222323\n1112111022232223\n1112211122222222\n1111221122222232\n0000000033222333\n0000000033222333\n0000000032222333\n0000000032223333\n0000000022233333\n0000000222233333\n0000002222333333\n0000022223333333\n\n3222111211111111\n3222111211111111\n2221111211111111\n2221111121111111\n2221121121111111\n2221122122111111\n3221122211111111\n3211222211111111\n2222211111211111\n2222211111111111\n2222121111121111\n2222211211112111\n1122211211111211\n1111222211111221\n1111111211111122\n1111111111111111\n\n0000222223223333\n0002222232223333\n0022222222233332\n0222222222233332\n0222222323333332\n2222222333333322\n2222222333333222\n2222223333332223\n2222333332122111\n2223333322122111\n2223323222211122\n2233323221222222\n2233322212221222\n2233222212212122\n2333222222122112\n3332222222211111\n\n2211111100000022\n1221111100000222\n1122111100002222\n1112211100002222\n2212221100022222\n2222222100222222\n2222222200222222\n2122222202222222\n1111000022222332\n2111100022223332\n2211100022223232\n2221110022233222\n2222110022333222\n1122111022332222\n2111221022332223\n2111122232322223\n\n2322222222111111\n3322232322111111\n3222232222111111\n2222232221111121\n2222332222111221\n2222333222112111\n2222332222121111\n2223322322221111\n3333332212221122\n3333323212222221\n3333323212211111\n3333232211111111\n3333232211111111\n3332332211111112\n3323332211111112\n3323332211111112\n\n2221111100000000\n1122211100000000\n1222111100000002\n1222111100000002\n2222111100000222\n2221111100002222\n2221111100222222\n2111111122222222\n2000000022222222\n1100000022222223\n1110000022222233\n2111000022222232\n1221100022222232\n1112110022222322\n1111111022223222\n1111111122232222\n\n3222222322323322\n3222232322223222\n2222322222232223\n2222323222222232\n2222323222222332\n2222322222322322\n2223222322223322\n2222223222233222\n2232332222221111\n2222322222211111\n2322322222211111\n2323322222221111\n3323222222221111\n3223222222221111\n2232222222222121\n2322222222222221\n\n1111111111121111\n1111111111121111\n1111111211112111\n1111111211112211\n1111111211111111\n2111111211111211\n2111112211111122\n1111112211111112\n2121111111221111\n2122111111111111\n2222111111111111\n2222111112111111\n2222211111221111\n2222211111112221\n1222221111111111\n2222222111111111\n\n1000000000000000\n1100000000000000\n1100000000012200\n1110000000122211\n1111000011222221\n1111100011222122\n1111110021221222\n1111111022212222\n0000000000000000\n0000000000000000\n0000000000000022\n0000000000002211\n0000000011122212\n0022112211222112\n2222212221221122\n2222221122221222\n\n0000000002100000\n0000000222210000\n2100002222211100\n2210022121221111\n2211222111221111\n2221122221221111\n2222122222212121\n2222222222211221\n0000000200011000\n2100002101111100\n1110022111111112\n1211121211211112\n1221111211221122\n2222212221211122\n2222112222221122\n2221122212222221\n\n0220000000000000\n2222100000000000\n2222110201100011\n2122111212111111\n2122211211221111\n2122211111112221\n1122221111111111\n1222222111111111\n0011100022222211\n1222110022222122\n2221211000221122\n2221221100000000\n2221111100000000\n2211121100000000\n1212112200000000\n2212211100000000\n\n2221222222222222\n2122122222221222\n1122212222211222\n1122222122112221\n0012221122100221\n0001220021000022\n0000000000000002\n0000000000000000\n2222122222211222\n2122112222221122\n1122211222222122\n1112221212211112\n0000221112111212\n0000002211100221\n0000000021000021\n0000000000000002\n\n2221122112222221\n2221212111222211\n2122111121222111\n1122111121222112\n2122111121221112\n2221110022221102\n2221000022221000\n0210000002200000\n1222222122122111\n2222112212121122\n2121112222111211\n1122112222211111\n1121111222212211\n1111111222212110\n0111110012221100\n0001100000111000\n\n1111111122222211\n1111111122211111\n1111222111111110\n1122111111111100\n1211111121110000\n0110001121000000\n0000000000000000\n0000000000000000\n0002222200022222\n0002232200002222\n0000223200000222\n0000022200000222\n0000002200000022\n0000000200000002\n0000000000000000\n0000000000000000\n\n3332232122222232\n3332222122222223\n2232222102222222\n2232222102222222\n2222222202222222\n2223222200222222\n0222322200222222\n0022322200022222\n1111100032332211\n1111000022232211\n1111000032222211\n1110000032223211\n1110000032223221\n1100000033222221\n1100000033222221\n1000000033322221\n\n1111112200002223\n1112222100002222\n1112221100000222\n1122211100000222\n1122111100000022\n1221111100000022\n2211111100000002\n2111111000000002\n1111100033222233\n1111000023322233\n1111000022322223\n1110000022332223\n1100000022232223\n1000000022232223\n0000000022222222\n0000000022222222\n\n2222111111111111\n2222111111111111\n2222111111111112\n3222111111111111\n3222211111111111\n3222211111111111\n3222211112211111\n3322211112111111\n2222111111112211\n2221111111122111\n1211112211121110\n1111222111121100\n1111222111211100\n1111222212111100\n1112222211111000\n1112222111211000\n\n0000022223333333\n0000002222333333\n0000000222233333\n0000000022233333\n0000000032223333\n0000000032222333\n0000000033222333\n0000000033222333\n2222223232112222\n2222222232211222\n2223222322211221\n2222232322211211\n0222223222211111\n0022222322211112\n0002222332221112\n0002222232221112\n\n1111111111111111\n1111111211111122\n1111222211111221\n1122211211111211\n2222211211112111\n2222121111121111\n2222211111111111\n2222211111211111\n1111111111111211\n1111111111111112\n2211111111112212\n2111111122222112\n2111111122121122\n1111111122211122\n1111111121111121\n1111111111111111\n\n1111111100222300\n1111111100023032\n1111111100000322\n1111111100000222\n1111111100000222\n0000000000000322\n0000000000000033\n0000000000000003\n0000000000222330\n0000000023023300\n0000000023300000\n1111111122330000\n1111111123330000\n1111111133330000\n1111111133300000\n1111111133000000\n\n0000332233000000\n0033223223323000\n0322232223332300\n0332222233333300\n0033322233333000\n0000333333300000\n0000000000000000\n0000000000000000\n3333222300000000\n2222222200000333\n2222222200333222\n2222222203222222\n2222233303322332\n3333333300333333\n0000000000000000\n0000000000000000\n\n0000000022222300\n3333000033333000\n2333330000000000\n2222233022223300\n2223333022233330\n3333330033333300\n0000000000000000\n0000000000000000\n0032222200033222\n0003333300322222\n0000000003222222\n0032222203223222\n0333233200332222\n0033333300033333\n0000000000000000\n0000000000000000\n\n2233000022200032\n2223300022233023\n2223330022222300\n2223330022222300\n2233300022223300\n3330000022333000\n0000000023330322\n0000000033302222\n0000000030022330\n0000002230222223\n0000022202223222\n0000022202233222\n0000022202222223\n0000032203222223\n0000002220322233\n0000000322033330\n\n0000000000002222\n3000000000022222\n3300000023022222\n3300000023333222\n3300000022333222\n3300000022330323\n3000000023300333\n0000000033023000\n0000000022200000\n0000000022230000\n0000000022330000\n0000000223330330\n0000002233303233\n0000002233302223\n0000003233022233\n0000000300222230\n\n0000000000000000\n0000000000000000\n0000000000022120\n0000000002121112\n0000000021111112\n0000000011111211\n0002110011212211\n0022221112211222\n0000000000000000\n0000000000000000\n0000000000000000\n0000000010000000\n0000000221100000\n0000001222110000\n0000011122111000\n0000011212221100\n\n0222221112211112\n2222211111211112\n1222122111211112\n1222221212211112\n2221111212221122\n2222212222211122\n2222312222221122\n2221122212222221\n1000111122121112\n1101111122221111\n1221121122222112\n2122221122222212\n1122211121222212\n2122111121222211\n2221212111222211\n2221122112222221\n\n0022221112211222\n0002110011212211\n0000000011111211\n0000000021111112\n0000000002121112\n0000000000022120\n0000000000000000\n0000000000000000\n0000011112221100\n0000011122111000\n0000001222110000\n0000000221100000\n0000000010000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n2221122212222221\n2222112222221122\n2222212222211122\n2221111212221122\n1222221212211112\n1222122111211112\n2222211111211112\n0222221112211112\n2221122112222221\n2221212111222211\n2122111121222211\n1122211121222212\n2122221122222212\n1221121122222112\n1101111122221111\n1000111122121112\n\n0000000001110002\n0000000000111123\n0000000000011230\n0000000000003220\n0000000000003011\n0000000000003011\n0000000000000221\n0000000000000230\n0000000000000023\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0111000000000000\n0111122220000000\n1111111122220000\n1111111111133333\n1111111111111110\n0000220000220000\n1111111111111100\n1111111110000000\n0111000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0013110000000000\n0001331100000000\n0000133311000000\n0000013333110000\n0000001111111022\n0000303333333102\n0000303333333333\n0000301111111111\n0000020333333333\n0000023033333111\n0000002301111000\n0000000201000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n2000000000033111\n2221000000003330\n3333333300000333\n1113310000000033\n3311000000000011\n0000000000003013\n0000000000003013\n0000000000003011\n0000000000000203\n0000000000000303\n0000000000000303\n0000000000000201\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n1100000000000000\n1111110000000000\n3011111111100000\n3330222223333300\n1111122222200000\n3333302222223333\n3333333333333111\n1111111111300000\n3333333310000000\n3333111000000000\n3110000000000000\n1000000000000000\n\n0000000000000000\n0000000000000000\n0000001111000000\n0000113110000000\n0001331101111000\n0003311011331100\n0013111001133110\n0013310220113110\n0011310220111310\n0001111001013110\n0001110113101100\n0000001133101000\n0001113331100000\n0000111111000000\n0000001100000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000111000000\n0001011133310000\n0011011331331000\n0011011111131000\n0113101001113100\n0113110220011100\n0013310220100000\n0011331001110000\n0001110111310000\n0000001113310000\n0000113133110000\n0000011311100000\n0000001111000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000303000000\n0000223303330000\n0000233303333000\n3221022202222203\n3221011101111101\n0000111101111100\n0000221101110000\n0000000101000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000011101110000\n0000133301111000\n0000222220200000\n1111111110330300\n0022222011110203\n0022003311111101\n1133333311332200\n0000112212221100\n0000111101111000\n0000011101110000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000001100000000\n0000013301110000\n0000133301111000\n0001222202111100\n2222333330320000\n0012201110110300\n0023222000110203\n0022222000110101\n0012201110110100\n2222333310333200\n0001122202222100\n0000111101111000\n0000011101110000\n0000001100000000\n0000000000000000\n\n0000001300000000\n0000013301110000\n0000133301111000\n0001322201111100\n2222222202220000\n1111333300300000\n0032001130110300\n0333222010110303\n0333222000110201\n0032001110110100\n1111222210100000\n2222111101110000\n0001222202222200\n0000111101111000\n0000011101110000\n0000001100000000\n\n0000000000000000\n0000300330010000\n0000302222010000\n0001322222211100\n0011310130113110\n0111301132113320\n0111311122113320\n0111310000113320\n1001301132013102\n1100001132000023\n1100000000000023\n1000001132000002\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001012332000000\n0000113333033000\n0022211133022300\n0232001111000100\n0220112111000000\n3020132200000000\n0300111022000000\n0133110132020000\n0111330110230000\n0011113010100000\n0011111000100000\n0001110000000000\n0000000000000000\n0000111000000000\n0000011100000000\n0000000000000000\n\n0000000000000000\n0033111111111111\n0000001113333000\n3332301130000300\n1112201300332030\n0001111303222203\n0000011303222223\n0000001300222223\n0000000130000022\n0000000001111122\n0111111111000022\n0001111110000222\n0000011110003220\n0000000110032220\n0000000000322220\n0000000003222222\n\n0000000000000000\n0033111111111111\n0000001113333000\n3332301130000310\n1112201300322031\n0001111303222203\n0000011303222203\n0000001300322003\n0000000130220031\n0000000011122311\n0000000000022111\n0000000000220010\n0000000032200100\n0000003320001100\n0000332222111110\n0033222222211111\n\n3300000000000000\n1330000000000000\n0133000310000000\n0013300131000000\n0001211111100000\n0001223333110000\n0001030000311000\n0001300022031100\n0001300222201110\n0001300222201111\n0000130222222103\n0000013000022000\n0000011222221000\n0001132222110000\n0113322221100000\n1332222222222200\n\n0000001100000011\n0000011300000113\n0000123300001233\n0001223300012233\n0000000000000000\n0130133000101111\n1230130200103331\n1230102300003331\n1230102200003331\n0130130200103331\n0000133000101111\n0000001100000000\n0220002300220023\n0221002300220023\n0221002300220023\n0220002300220023\n\n1100000000000011\n3110000000000113\n3321000000001233\n3322100000012233\n0000000000000000\n0331010000010133\n0330200002010133\n0002230032200133\n0002230032200133\n0330200002010133\n0331010000010111\n1100000000000000\n3200220000022023\n3200220000022023\n3200220000022023\n3200220000022023\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000001\n0000000000001112\n0000000111112233\n0001111222333333\n0000000111112233\n0000000000001112\n0000000000000001\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000011\n0000000000011122\n0000000000112223\n0000000011122333\n0000011112223333\n0011113322233333\n0000011112223333\n0000000011122333\n0000000000112223\n0000000000011122\n0000000000000011\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000011111\n0000000011111222\n0000001111122233\n0000011112223333\n0000111122233333\n0001111222333333\n0001112223333333\n0011112223333333\n0001112223333333\n0001111222333333\n0000111122233333\n0000011112223333\n0000001111122233\n0000000011111222\n0000000000011111\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000010000000\n0000000010000000\n0000000121000000\n0000001232100000\n0111122333221111\n0000001232100000\n0000000121000000\n0000000010000000\n0000000010000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000001100000000\n0001111100000000\n0111122200000111\n1112222200011122\n1122223300111223\n1122223300111223\n1112222200011122\n0111122200000111\n0001111100000000\n0000001100000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n3000000030000000\n0330000003300000\n0333033303330333\n0033300000333011\n0003001100030122\n0030011200301222\n3030012230301222\n3030112230301222\n0030112200301222\n0003011100030122\n0033301100333011\n0333033303330333\n0330000003300000\n3000000030000000\n0000000000000000\n\n1011111000000000\n3033333303330000\n1011111100330030\n1011111000330030\n0000000000330030\n0000000000330030\n0000000003333033\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0003100000000000\n0010000000000000\n0101310003033330\n0001130003030030\n0000131003030030\n0000113003033330\n0000013133030000\n0000001300000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001100001300130\n0012310013331333\n0122331001300130\n0133221000000000\n0013210000000000\n0001100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n2222222200000000\n2222222200001222\n0000000000011333\n0000000000013333\n0000000001111111\n0000000000021111\n0000000000220220\n0000000003223320\n0000000003221110\n0000000000220110\n0000000000021011\n0000000003333333\n0000000000011111\n0000000000001111\n0000000000000111\n0000000000000000\n\n2002000000000033\n0220000000000133\n1000000000000110\n3000000000000000\n1000000000330000\n0000000001330000\n2202000001100000\n3303000000000000\n1101000000000000\n1101000000000000\n0000000000000000\n3000000000000000\n1000000000000000\n0000000000000000\n0110000000000000\n1111000000000000\n\n2000000000030000\n0000100110000000\n0000000000000030\n0000030300000000\n0031010100230000\n2020000101010010\n0002101012100000\n0000023331000000\n2020101332000000\n0012010331200000\n0000201212010000\n0023010130003200\n0001030000301000\n0130003200300310\n0000000000000000\n0002000003000000\n\n0000000000000000\n0000020000000000\n0000010020000000\n0000000002013000\n0003200033121300\n0002100333210100\n0000000233210000\n0000000122110000\n0000331011110320\n0003332100200210\n0010332101220000\n0001221101120000\n0030111000100000\n0000000010000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0020000000000000\n0000000000001200\n0030202000200010\n2001320001003000\n0000100000300030\n0210003000100000\n1320200000000000\n0100300000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000003\n0000000000000003\n0000000300300301\n0000000200020201\n0000320200000030\n0000220100300020\n0000003100023011\n0000000100000231\n0032211132110011\n0000003100003213\n0000220100322100\n0000320200001130\n0000000200020101\n0000000300300201\n0000000000000303\n0000000000000003\n\n0000000030000000\n0100000001000000\n0010000000000000\n0001000000000000\n0000200200030013\n0000020000001022\n0000003022000012\n0000030313000111\n0000200000130111\n0000003000133122\n0000020000122222\n0000200200012233\n0001000000012233\n0010000000111222\n0100000000111111\n0000000000112222\n\n0001222102000000\n0022333100210000\n0123333100120000\n0123332300000000\n0122232300001200\n0112221230001320\n0111113223001121\n0011113323100013\n0000012211110133\n0000011121121133\n0000001122232233\n0012100132121223\n0023200032211122\n0012100022111112\n0000000011222211\n0000000012233321\n\n1223332302200000\n1233333313320000\n1233333313320000\n1122333201100000\n3122222100000000\n2311111200000000\n2233323222200011\n2123333233310123\n2122333233320223\n1222323133322231\n0123332233212331\n0123332222113112\n0122322111111112\n0112221113331112\n0011111033332111\n0001110033332111\n\n1122222200000022\n1233323300000011\n3333332101110000\n2333332101220000\n2333322301210000\n1222223300000000\n1111113300000000\n2111112300000221\n1111111200001133\n2233310100001112\n1233110022000111\n1111100023300000\n0111000023330000\n0000000022320000\n0000001122210000\n0000001211100000\n\n2102200002200000\n2233320313320000\n1133100112220000\n1110011001200000\n3200111000000000\n3320232100000033\n3310233100000012\n3210122000000112\n2110011000010111\n1100000000221122\n0000000000123222\n0001000000112333\n0011200000112233\n0002000000011223\n2000000000011232\n0000000000011222\n\n0001122100000000\n0001222100220000\n0001321202332000\n0000111101222000\n0000011100120000\n0022000130000000\n0232100132000220\n0222100122112332\n0011000222112333\n0000000211102233\n0000000121101222\n0000000022101122\n0000000022000111\n0000000021112222\n0000000021223322\n0000000011223333\n\n2223333300000000\n1222333300000000\n1112222300000000\n2221112200100000\n2222223301200000\n3332233302320001\n1332233112220012\n2232221111211122\n3321111321111331\n3321011121212321\n1210001121122221\n1110000011222211\n0000000022222222\n0000000023323222\n0000000033333322\n0000000033333322\n\n3333322200000000\n3332222200000000\n3322211200000020\n2222221100000233\n3332222211000020\n3332332131000000\n3312221110000000\n1111221010000000\n3311110000000000\n3300000020000000\n1000000310002000\n0000002212023200\n0000001211002000\n0000001121100000\n0000000121100000\n0000000011100000\n\n1100000000000000\n2100000000000000\n1100000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000020000\n0000000000132022\n3300000000010133\n3330000000000133\n2320000000000112\n2220000000000111\n1100000000220011\n0000000002231000\n\n0122200300000000\n0011001300000000\n0000011200000000\n0000011200000000\n0000011100000000\n0000011102300000\n0000001112330000\n0000000212221110\n0000001101102221\n0000012220012321\n0000012222013321\n0000012233112221\n0000011222121112\n0000001111122213\n0000000011123322\n0000000012233321\n\n2223112200000000\n2333133200000000\n2333333300000000\n2333333200000000\n2222122100000000\n1111111100000000\n1123311202300000\n2233333202200000\n3323322100000000\n3332211000000023\n3321100003200022\n2221020023120000\n2210132021030000\n1100020031000000\n0000000032110000\n0000000033211000\n\n3300233000000011\n3100020000000122\n2100000000000132\n1100230030112132\n1001233001122332\n0001222001332322\n0000110001233211\n0000000001222122\n0000000001123222\n0000000011233332\n0000000012233331\n0000000012233331\n0000000012223321\n0000000011222220\n0000000001112210\n0000000000111100\n\n1000000002200220\n1100000020022002\n2100000020003002\n2100000002023320\n2000000002022020\n1110000020000002\n2221000020022002\n3331003002200220\n3322000002200220\n3221000020022002\n2211033020000002\n1110133202022020\n1100122202023320\n0000012020003002\n0000000020022002\n3000000002200220\n\n0002200000000000\n0220022000000000\n0203002000000000\n2033200200000000\n2002200200000000\n0200002000000000\n0220022000000000\n0002200000000000\n0002200000000000\n0220022000000000\n0200002000000000\n2002200200000000\n2033200200000000\n0203002000000000\n0220022000000000\n0002200000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000111000000\n0000011122100000\n0000111211211000\n0000122222221100\n0001211222221100\n0001122212211100\n0001112211111100\n0000111111111000\n0000011111110000\n0000000111000000\n0000000000000000\n0000000000000000\n\n0220022000022000\n2002200202200220\n2000000202000020\n0202202020022002\n0233202020023302\n2003000202003020\n2002200202200220\n0220022000022000\n0220022000022000\n2002200202200220\n2003000202003020\n0233202020023302\n0202202020022002\n2000000202000020\n2002200202200220\n0220022000022000\n\n0000000000000000\n0000000000000000\n0000000100000001\n0000010100000101\n0000110200001202\n0001120000012202\n0000000000000002\n0011200000112223\n0011200000112223\n0000000000000002\n0001120000012202\n0000110200001202\n0000010100000101\n0000000100000001\n0000000000000000\n0000000000000000\n\n0000000000000100\n0000001000110101\n0001102001120200\n0011202101220322\n0012302000000300\n0000002111233301\n0122222300020013\n0001013301020133\n0001013301020133\n0122222300020013\n0000002111233301\n0012302000000300\n0011202101230322\n0001102001120200\n0000001000110101\n0000000000000100\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000003332100000\n0333303321032000\n0222202210322100\n0000001103221100\n0000000032211100\n0000333322111100\n0001111111111000\n0000002222200000\n0033322111111100\n0333221111111110\n0302200110011010\n\n0000000000000000\n0000000001111313\n0000000000000000\n0000000000011111\n0000000010011312\n0000222210011312\n0000111110011312\n0000000010011312\n0000222210011312\n0000222210011312\n0000222200000000\n0020222200012121\n0010333300012121\n0200222200000000\n0120333333333333\n0020333331131311\n\n0000000000000000\n1133333300000000\n0000000000330000\n1111133300220000\n0022203300003300\n0022203300002203\n0022203300000023\n0022203300000022\n0022203300000011\n0022203300000000\n0000000000003333\n1222333300011111\n1222333300000022\n0000000000333221\n3333333303332211\n3331133303022001\n\n0000000000000000\n0000023003330000\n0000023003000333\n0000002303330303\n0000002300030303\n0000000000030303\n0000003303330333\n0000002200000000\n0000001100000000\n0000000000000000\n0000333300000000\n0001111100000000\n0000002200000000\n0033322100000000\n0333221100000000\n0302200100000000\n\n0000000000000000\n0000000000000000\n0333033300000000\n0303030300000000\n0303030300000000\n0303030300000000\n0333033300000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000001100\n0000000000112230\n0000000000001100\n\n0000000000000000\n0000000000000000\n0000110000001100\n0001131000011110\n0001310000033100\n0000101300000111\n0022010300022103\n0022010300022103\n0022010300022103\n0022010300022103\n0000101300000111\n0001310000033100\n0001131000011110\n0000110000001100\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0011000000001310\n0111100000013310\n0011100000013310\n1101000000010011\n3010200000002201\n3010200000002201\n3010200000002201\n3010200000002201\n1101000000010011\n0011100000013310\n0111100000013310\n0011000000001310\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0110000000000001\n1111000000000013\n0011000000000013\n1101000000000110\n1010000000000102\n1010000000000102\n1010000000000102\n1010000000000102\n1101000000000110\n0011000000000013\n1111000000000013\n0110000000000001\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n1000000000000000\n3100000000000000\n1100000000000000\n0110000000000000\n2010000000000000\n2030000000000000\n2030000000000000\n2010000000000000\n0110000000000000\n1100000000000000\n3100000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n\n0000033300000000\n0003333300033300\n0000330000003333\n0000011100000111\n0000101100001000\n0000110000001102\n0010100200101023\n3030302330303022\n1010102200001002\n0010100200001033\n0000110000001311\n0000003300003100\n0000031100011111\n0000310000111111\n0001111100001111\n0000111100000000\n\n0000000000000000\n0000000000000000\n0000003300000000\n0000031100000011\n0000300200000102\n0001000200001013\n0010101300101133\n3030311130301300\n1010133310103111\n0010311100131111\n0003110000311111\n0031111100111111\n0001111100011111\n0000111100001111\n0000011100000110\n0000000000000011\n\n0000001300000000\n0000013300000000\n0000030000000000\n0000131100000000\n0000311100000000\n0001111100000000\n0013111100000000\n1031111100000000\n1011111100000000\n0011111100000000\n0001111100000000\n0000111100000000\n0000111100000000\n0000010000000000\n0000011100000000\n0000001100000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n[CHR2] CH16\n0000000000000000\n0000000000222000\n0000000002202200\n0000000022000220\n0000000022000220\n0000000022222220\n0000000022000220\n0000000022000220\n0000000000000000\n0022222022000220\n0220000022202220\n2200000022222220\n2200222022222220\n2200022022020220\n0220022022000220\n0022222022000220\n\n0000000000000000\n2222222022000220\n2200000022000220\n2200000022000220\n2222220002000200\n2200000002202200\n2200000000222000\n2222222000020000\n0000000000000000\n0222220022222200\n2200022022000220\n2200022022000220\n2200022022000220\n2200022022222000\n2200022022022200\n0222220022002220\n\n0000000000000000\n0000000022222222\n0000000031333133\n0000000031311131\n0222222031333133\n0000000011311131\n0000000011333133\n0000000022222222\n0000000000000000\n2222222222222222\n2133313331331113\n2131113111313113\n2133313331313113\n2111313111313113\n2133313131331113\n2222222222222222\n\n0000000000000000\n2222222022222222\n1313332013133313\n1313132013131113\n1313332013133313\n1313112013111311\n3313112013133313\n2222222022222222\n0000000000000000\n2222222222222222\n2113111333131311\n2113333311131311\n2113131333131311\n2113111313131311\n2113111333131333\n2222222222222222\n\n0000000000000000\n2222222022222222\n1333112033313131\n1311112031313131\n1333112031313131\n1311112031313131\n1333112033313331\n2222222022222222\n0000000000000000\n2222222222222222\n2111331133113111\n2111313131313111\n2111313133113111\n2111313131313111\n2111331133113331\n2222222222222222\n\n0000000000000000\n2222222022222222\n3331112011311133\n3111112013131131\n3331112013331133\n3111112013131111\n3331112013131133\n2222222022222222\n0000000000000000\n2222222222222222\n2111311131133311\n2111311111131111\n2111311131133311\n2111311131131111\n2111333131133311\n2222222222222222\n\n0000000000000000\n2222222022222222\n3331112033313331\n3113112031311311\n3331112033311311\n3113112031111311\n3113112031111311\n2222222022222222\n0000000000000000\n2222222222222222\n2113331131133311\n2113131131131311\n2113131131131311\n2113131131131311\n2113331131133311\n2222222222222222\n\n0000000000000000\n2222222022222222\n3113112011111111\n3313112011111111\n3333112011111111\n3133112011111111\n3113112011111111\n2222222022222222\n0000000000000000\n2222222222222220\n2111111111111120\n2111111111111120\n2111111111111120\n2111111111111120\n2111111111111120\n2222222222222220\n\n0000013333333333\n0000133333333333\n0000133333333333\n0000113333333331\n0000113303333112\n0001111320011122\n0113333322221122\n1333333322222122\n3333333333311111\n3333333331111111\n3333333311222011\n3333333312222211\n3333333322222011\n3333333322202222\n3333333122222222\n3333331122022222\n\n3333333311111333\n3333333311111113\n3333333311022211\n3333333311222221\n3333333311022222\n3333333322220222\n1333333322222222\n1133333322222022\n3310000033333333\n3331000033333333\n3331000033333333\n3311000013333333\n3311000021133330\n3111100022111002\n3333311022112222\n3333333122122222\n\n0000000033333333\n0000000033333333\n0111000033333333\n3333110033331133\n3333113111111111\n3333331300111111\n3333313100011111\n3333333300001111\n0000000033333333\n0000000033313133\n0000000033131311\n0000000031313111\n1113331011111110\n3333333111111100\n3333333111111000\n3333333311101011\n\n0000111133333333\n0001111133333131\n0011111133333313\n1111111133331131\n3333113333331100\n3333333301110000\n3333333300000000\n3333333300000000\n1110101133333333\n1111100033333331\n1111110033333331\n1111111011133310\n3131311100000000\n3313131100000000\n3331313300000000\n3333333300000000\n\n0000000000000000\n0222220002222200\n2200022022000220\n2200022000002220\n2200022000222200\n2200022002222000\n2200022022200000\n0222220022222220\n0000000000000000\n0002200002222220\n0022200000002200\n0002200000022000\n0002200000222200\n0002200000000220\n0002200022000220\n0222222002222200\n\n0000000000000000\n0002220000222200\n0020220002200000\n0200220022000000\n2000220022222200\n2222222022000220\n0000220022000220\n0000220002222200\n0000000000000000\n2222222022222220\n2200000022000220\n2222220000002200\n0000022000022000\n0000022000220000\n2200022000220000\n0222220000220000\n\n0000000033333333\n0222200033333333\n2200020033333333\n2220020033333333\n0222220033333333\n2002222033333333\n2000022033333333\n0222220033333333\n0000000000000000\n0222220000000000\n2200022000100000\n2200022000000000\n0222222000000000\n0000022000000000\n0000220000000000\n0222200000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000001000000\n0000100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000001000010000\n0000000000000000\n\n0000000000000222\n0000000000200000\n0000000102200301\n0000002010200011\n0000020111000112\n0000201121101110\n0001011201122311\n0000112031110011\n0022011111120013\n0211102111200001\n0211100212000000\n0211000020001222\n0110112000000100\n0101112000110102\n0011222002210120\n0232000002230202\n\n0022200000000000\n3300000200000000\n1110300220100000\n1111000201020000\n2221100011102000\n0001110112110200\n0011322110211010\n2211001113021100\n2231002111111000\n2210000211120000\n1100000021200322\n0022000002000222\n2201000000030000\n0020001010113303\n2202001010011101\n3320202020300000\n\n0010122100000000\n0210122000000001\n0210120100002203\n0210301100022200\n0210011200122211\n0210111001302120\n0012231103121201\n0000001103121013\n0000001303121013\n0000000103121201\n0000000001302120\n0000122200122211\n0000010000022200\n0011010200002203\n0221012000000001\n0223020200000000\n\n0000000000000000\n1100000000000022\n3331000000000222\n0013100000010222\n1100000000130011\n0210220000310120\n1021222001301201\n3101222001301011\n1101222001301013\n1021222000001201\n0210220000222120\n1100000000222211\n0013100000022022\n3331000000001311\n1100000000000133\n0000000000000000\n\n0000013330000000\n0333333333310000\n0000333333331000\n0011111111111100\n0111111110000000\n3333333300000000\n0221111103030300\n0222010001010101\n0322010001010101\n0223333301010100\n3331111100000000\n0111111130000000\n0011111113333000\n0001111111110000\n0111011111100000\n0000011110000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000003333000000\n0003111113330000\n1112000000000000\n0223333301010101\n3131111131010101\n0311111113333300\n0311111111111100\n0031111111111000\n0001111111110000\n0000111111100000\n0111100000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0001111110000000\n0131111111000000\n3311111111131303\n0223111111111101\n0003333331130000\n0000000000000000\n1111100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000033333000000\n1113311111330000\n0011111111113000\n0111111111111300\n1111111110000000\n0222000001010101\n0222011101010101\n1111111111111100\n0111111111111000\n0001111111110000\n1111110000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000022222222\n0000000011111133\n0000000011111331\n0000000011111113\n0000000011111111\n0000000011111113\n0000000022222222\n0001000000000000\n0011100022222222\n0011100033111111\n0112110013311111\n0112110033111111\n1111111011111111\n1111111031111111\n0001000022222222\n\n0000000000000000\n2200022022222200\n2200022022000220\n2200022022000220\n2222222022000220\n2200022022222200\n2200022022000000\n2200022022000000\n0000000000000000\n0022220022000220\n0002200022202222\n0002200022202222\n0002200022000222\n0002200022220110\n0002200022221111\n0022220022221113\n\n0222000022000000\n2222022022220000\n2222022222222020\n2222222222222000\n2222222222222220\n2220222222222200\n0000122222222000\n0000111100010000\n0000222200333333\n0002222200333333\n0022222200333313\n2022222200033311\n2202222200033333\n2220022200001333\n2222220200000133\n2202222000000003\n\n3222220211111131\n3322223311333333\n3333333333333333\n3113333311111111\n3111331111111111\n3333333033333333\n3333330033333333\n3333330033333333\n1111111111111130\n3311113333111130\n3333333333333300\n1133331111111111\n1111111133333333\n0133333333333333\n0011333333333333\n0111113333333333\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000001130000000\n0000133331000000\n0000033331100000\n0000013331100000\n0100003311130000\n0000000000000000\n0011111000000000\n1113333100000000\n3333333300000000\n3333333300011333\n3333333333333333\n3333333313333333\n3333333303333333\n\n0000000033333331\n0000000133333313\n0000133333333113\n0013333333331131\n3333331133311331\n3333311333113311\n3333133311333311\n3311333313333111\n0310000333311000\n3331000333331000\n3331100333111000\n3311101311111000\n1133333333110000\n3333333331100000\n3333333311000000\n3333333110000000\n\n0033333333333311\n0013111133333111\n0001111133331113\n0001113333311133\n0011333333111333\n0013333331113311\n0133333311133311\n1333333313333111\n1133333333333111\n1333333333331111\n3333333333311100\n3333333333111100\n3333333331111000\n3333333311110000\n3333333111100000\n3333333110000000\n\n0000000033333113\n0000000033311133\n0000000033331133\n0000310033111331\n0000331031330333\n0001331013300133\n0013313111100011\n1333133311000000\n3100000033331111\n1110000033131111\n1111000031111110\n0000111111111000\n0111111033111000\n1111110031110000\n1111100011110000\n1111100011100000\n\n0000000000033233\n0000000000222200\n0000000202222220\n0000022202222222\n0000222202222222\n0002222200222220\n0002222200000000\n0000220000000000\n0000000122222220\n0000001322222220\n2222201322222220\n2222220122222202\n2222002202222022\n2220222200000022\n2022222200000000\n0222222200000000\n\n1100000000002222\n1100000002202222\n1120000022202222\n1222000022222222\n1102222022202222\n2222022222000220\n2222202200000000\n2222220000000000\n0000222022222222\n0022222222202222\n0222222222222222\n0222222222022222\n0222222020022220\n0022220000002200\n0000000000000000\n0000000000000000\n\n2222220022222200\n2222222022222220\n2222222022222220\n2222222222222220\n2222220222222200\n0022200022220000\n0000000000000000\n0000000000000000\n0202222202220000\n0002222222222002\n2220222222222222\n2222022222222202\n2222002202222200\n2220000000222000\n0000000000000000\n0000000000000000\n\n2222200022200000\n2222220022220000\n2222222022202220\n2222000022022222\n2220222000222222\n0000222000022220\n0000000000000000\n0000000000000000\n0000000213333333\n0222202200333333\n2222220200133333\n2222220000033333\n2222220000033333\n0222200000033331\n0000000000133313\n0000000001333131\n\n3100000000000000\n3311001301111100\n3333333313333111\n3333333333333333\n0333333233333333\n2001112233333333\n2222112233333333\n2222212233333333\n0000000000000000\n0000000000000000\n0000000000000000\n0000000311000000\n0000001333310000\n0000011333300000\n0000011333100000\n0000311133000010\n\n0001133330000130\n0001333330001333\n0001113330011333\n0001111131011133\n0000113333333311\n0000011333333333\n0000001133333333\n0000000113333333\n1333333300000000\n3133333310000000\n3113333333310000\n1311333333333100\n1331133311333333\n1133113331133333\n1133331133313333\n1113333133331133\n\n0000000011333333\n0000000011133333\n0000000031113333\n0000000033111333\n3331100033311133\n3333333311331113\n3333333111333111\n3333333011133331\n1113333333333311\n1111333333333331\n0011133333333333\n0011113333333333\n0001111333333333\n0000111133333333\n0000011113333333\n0000000113333333\n\n3333330031133333\n1111310033111333\n1111100033113333\n3311100013311133\n3333110033303313\n3333310033100331\n3333331011000111\n3333333100000011\n1111333322222102\n1111313322222222\n0111111322222202\n0001111122222200\n0001113302222202\n0000111300222002\n0000111100000000\n0000011100000000\n\n2221111222221113\n2222000222221111\n2222022222220110\n2220222222220222\n2220222222200222\n2200022220000022\n0000000000000000\n0000000000000000\n0000001100001111\n0000001100001222\n0000021122202222\n0000222122222222\n0222201122220222\n2220222222200000\n2202222200000000\n0022222200000000\n\n1000000000222222\n3100000002222222\n3102222202222222\n1022222200222222\n2200222202222200\n2222022222222220\n2222220200000000\n2222222000000000\n0000000020000000\n0000000022022220\n2000000020222222\n2220000000222222\n2222000000222222\n2222200000022220\n2222200000000000\n0022000000000000\n\n0022222200222222\n0222222202222222\n0222222202222222\n0002222202222222\n0222222200222222\n0222022200002222\n0000000000000000\n0000000000000000\n0000222022222020\n2002222222222000\n2222222222220222\n2022222222202222\n0222222022002222\n0022220000000222\n0000000000000000\n0000000000000000\n\n0022222222220000\n0222222222220220\n0222222222220222\n2222222022222222\n2022222022220222\n0000220002200022\n0000000000000000\n0000000000000000\n2222222202222000\n2222022222222220\n2222222222222220\n2222202222222222\n0222000220222222\n0000000000022220\n0000000000000000\n0000000000000000\n\n3333333100000033\n3333330000000333\n3333310000001133\n3333300000310331\n3333300001110111\n1333300001100111\n3133310001100001\n1313331031000011\n0000001300000000\n3100113333000000\n3333333333110000\n3333333311311000\n2333333011331110\n2211100211133111\n2211222211033311\n2212222211013331\n\n0000000011130000\n0000000011111100\n0000000033331111\n0000000033333111\n0000000013333311\n0000000011333331\n3100000011133331\n1130000033111113\n1110113300113331\n0011111311133333\n0011111311133331\n1100101111333333\n1110011113333333\n1111111133331131\n1110002131311331\n0222222233333111\n\n1110000010000001\n3331300031000111\n1333330033111113\n3111310033313331\n3311110003333112\n3331110020011122\n1111110022221122\n1111100022222122\n0000003300000000\n0000033300000000\n2222231300000000\n2222220100000000\n2222002200000000\n2220222200000000\n2022222200000013\n0222222200000311\n\n0000000000000111\n0000003300031333\n0000113300333331\n0001131100131113\n0111331100111133\n1113311100111333\n1133301100111111\n1333101100011111\n3300000013331100\n3330000033333111\n3311000013333111\n1330130033333311\n1110111033333331\n1110011013113333\n1000011013311313\n1100001311133333\n\n0000311110000001\n0011111111100013\n1111333331111133\n1113333313331333\n1133333121133330\n1333331122111002\n1333311122112222\n3111113322122222\n2202222033000000\n2222220233300000\n2220022231322222\n2202222210222222\n2022222222002222\n0022222222220222\n0002222222222202\n0000222222222220\n\n0000000000000003\n0000000000000333\n0000000000003333\n0000000000333331\n0000000033311111\n0000003033111111\n0003300311111133\n0333300033333333\n0000000030000000\n0000000031100000\n0000000031010000\n0000000031001000\n0000000131000013\n0000133311000033\n1113333111100333\n1333111133333333\n\n2202222000000003\n2222220200000133\n2220022200001333\n2200222200033333\n2000222200033311\n0000022200333313\n0000000000333333\n0000000000333333\n0001000033333300\n2222200033333300\n2222220033333330\n2222222031113311\n2222220031133333\n2222002033333333\n0000000033222233\n0000000032222202\n\n0111113333333333\n0011333333333333\n0133333333333333\n1111111133333333\n1133331111111111\n3333333333333300\n3311113333111130\n1111111111111130\n3333333300000000\n3333333300000000\n3333333300000000\n1111111100000000\n1111111100000000\n3333333330000000\n1133333330000000\n1111113133000000\n\n2222220011111000\n2222222011111000\n2222222011111100\n2222222201111110\n0222222000001111\n0022222011110000\n0022222011100000\n0003323331000000\n0222000003333000\n2222200200033003\n2222202200000030\n0000002200000000\n2222200200000000\n2222220000000000\n2222222000000000\n2222222000000000\n\n1333111133333333\n1113333111100333\n0000133311000033\n0000000131000013\n0000000031001000\n0000000031010000\n0000000031100000\n0000000030000000\n3333333300000000\n1111113320022000\n3311111100222022\n3331111102222202\n0033333122222200\n0000333322222202\n0000033322222222\n0000000322222102\n\n2000222213331333\n2202222200133131\n2202222200013310\n2220222200003310\n2220222200003100\n2222022200000000\n2222000000000000\n2221111200000000\n3300000000000000\n3000000000000000\n3000000022200000\n0000000022220000\n0000000022220000\n0000000022200000\n0000000020222200\n0000000002222222\n\n0000000010000000\n0000000031000000\n0000000033100000\n0022200033100000\n0222220002200000\n0222202222220000\n2222022222220000\n2220222202200000\n0000000000002000\n0000000000022220\n0000000000222222\n0000000000222222\n2200000000222222\n2222000020222222\n2222200022022220\n2222220020000000\n\n0022000011133333\n0222202213311313\n0222202213113333\n0022022233333331\n0000222233333311\n0022222213333111\n0002222233333111\n0000022213331100\n0001111131111133\n0011111113333111\n0011133313333311\n0011113311333331\n0013111311133333\n0033333111113333\n0003133300111111\n0000011100003111\n\n2222222022222022\n1200011122222222\n1111111122220222\n1110011111022222\n1101001111222221\n3111110011022211\n3111110011111113\n3311011111111333\n0022222222122222\n2202222222112222\n2220222222111002\n0222201121133330\n0000222113331333\n0000021131111133\n0000001111100013\n0000001110000001\n\n0220000013331011\n2222000011333011\n2222000011133111\n0220000001113311\n3310000000011311\n3310000000001133\n3100000000000033\n1000000000000000\n0000031111000013\n0000001310000110\n0000000011100110\n0000000011101110\n0000000013301300\n0000000033110000\n0000000033300000\n0000000033000000\n\n0000003333000000\n0111111110330000\n0000000001113000\n0003111111111300\n0331111110000300\n3111111100000000\n0221111103030300\n0220212001010103\n0320212001010101\n0221111101010100\n1111111100000000\n0111111110000100\n0001111111111100\n0000000001111000\n0111111110110000\n0000001111000000\n\n0111223303200000\n0002333303320000\n0023333303331000\n1133333303333300\n0001111100000001\n0003333303333033\n0002020200000011\n0002020201111311\n0002020202222322\n0002020200000022\n0002222202222022\n0001111100000002\n1112222201111100\n0022222202222000\n0002222202220000\n0111222202000000\n\n0000000000000000\n0000000000000000\n0221000000000000\n0222100002222000\n0333330001111200\n0000002203333302\n0333301101111121\n0111133301111311\n0222232202222322\n0000002200000022\n0111102201111002\n0111110000000200\n0222200002222200\n0222000002222000\n0000000000000000\n0000000000000000\n\n0111223300000000\n0002333300000000\n0023333300000000\n1133333300000000\n0001111100000000\n0003333301111002\n3302020201333301\n3302020202111131\n3302020202111132\n3302020202222202\n0002222202222002\n0001111100000000\n1112222200000000\n0022222200000000\n0002222200000000\n0111222200000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000001110002\n0000000000111123\n0000000000011230\n0000000000003220\n0000000000003011\n0000000000003011\n0000000000000221\n0000000000000230\n0000000000000023\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0111000000000000\n0111122220000000\n1111111122220000\n1111111111133333\n1111111111111110\n0000220000220000\n1111111111111100\n1111111110000000\n0111000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0013110000000000\n0001331100000000\n0000133311000000\n0000013333110000\n0000001111111022\n0000303333333102\n0000303333333333\n0000301111111111\n0000020333333333\n0000023033333111\n0000002301111000\n0000000201000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n2000000000033111\n2221000000003330\n3333333300000333\n1113310000000033\n3311000000000011\n0000000000003013\n0000000000003013\n0000000000003011\n0000000000000203\n0000000000000303\n0000000000000303\n0000000000000201\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n1100000000000000\n1111110000000000\n3011111111100000\n3330222223333300\n1111122222200000\n3333302222223333\n3333333333333111\n1111111111300000\n3333333310000000\n3333111000000000\n3110000000000000\n1000000000000000\n\n0000000000000000\n0000000000000000\n0000001111000000\n0000113110000000\n0001331101111000\n0003311011331100\n0013111001133110\n0013310220113110\n0011310220111310\n0001111001013110\n0001110113101100\n0000001133101000\n0001113331100000\n0000111111000000\n0000001100000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000111000000\n0001011133310000\n0011011331331000\n0011011111131000\n0113101001113100\n0113110220011100\n0013310220100000\n0011331001110000\n0001110111310000\n0000001113310000\n0000113133110000\n0000011311100000\n0000001111000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000303000000\n0000223303330000\n0000233303333000\n3221022202222203\n3221011101111101\n0000111101111100\n0000221101110000\n0000000101000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000011101110000\n0000133301111000\n0000222220200000\n1111111110330300\n0022222011110203\n0022003311111101\n1133333311332200\n0000112212221100\n0000111101111000\n0000011101110000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000001100000000\n0000013301110000\n0000133301111000\n0001222202111100\n2222333330320000\n0012201110110300\n0023222000110203\n0022222000110101\n0012201110110100\n2222333310333200\n0001122202222100\n0000111101111000\n0000011101110000\n0000001100000000\n0000000000000000\n\n0000001300000000\n0000013301110000\n0000133301111000\n0001322201111100\n2222222202220000\n1111333300300000\n0032001130110300\n0333222010110303\n0333222000110201\n0032001110110100\n1111222210100000\n2222111101110000\n0001222202222200\n0000111101111000\n0000011101110000\n0000001100000000\n\n0000000000000000\n0000300330010000\n0000302222010000\n0001322222211100\n0011310130113110\n0111301132113320\n0111311122113320\n0111310000113320\n1001301132013102\n1100001132000023\n1100000000000023\n1000001132000002\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001012332000000\n0000113333033000\n0022211133022300\n0232001111000100\n0220112111000000\n3020132200000000\n0300111022000000\n0133110132020000\n0111330110230000\n0011113010100000\n0011111000100000\n0001110000000000\n0000000000000000\n0000111000000000\n0000011100000000\n0000000000000000\n\n0000101100000000\n0001111100000000\n0001110200000111\n0000110200001112\n0001221201101123\n0002321212211122\n0002321112101112\n0002221011111011\n0001211011222111\n0011110122222211\n0012111123322221\n0001111233332221\n0000221233332221\n0001321223322221\n0001221122222221\n0000111012222211\n\n0111101100000000\n1110001200000000\n2221012211000000\n3222112222101100\n3322112233202220\n3322101222211232\n2221100122111122\n1111011111001111\n1110112210111100\n2221122201123200\n2321222301223310\n0221223301222210\n0001222301122211\n0000122200111102\n0000011111110012\n0000000011111012\n\n2222110212100000\n2222210022310000\n2333210112110000\n3333210211100000\n2332210221121000\n2222101122112100\n1110122123112100\n1001222223111100\n2101233222111000\n2211222111010000\n3211111021121000\n3211222122020000\n3212231132011000\n2100111020111000\n1000000001121000\n0000000010210000\n\n0000000100000000\n0000001100000000\n0000001100000000\n0000000100000000\n0000011100000001\n0000121200111012\n0000121101221122\n0000111001221012\n0000011011111111\n0000010111222211\n0000121112222221\n0000121112332222\n0000111112332222\n0000010112332222\n0000000112222221\n0000000111222221\n\n0111111100000000\n1111111200000000\n1222011200000000\n2232211200000000\n2232211111000000\n1222201122101200\n1111111232211220\n2111012222001121\n1221122310111101\n1110122301122100\n0000012201223210\n0000001101222210\n0000000001122211\n0000000000111112\n0000000011110012\n0000000011111012\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000001\n0000000000001112\n0000000111112233\n0001111222333333\n0000000111112233\n0000000000001112\n0000000000000001\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000011\n0000000000011122\n0000000000112223\n0000000011122333\n0000011112223333\n0011113322233333\n0000011112223333\n0000000011122333\n0000000000112223\n0000000000011122\n0000000000000011\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000011111\n0000000011111222\n0000001111122233\n0000011112223333\n0000111122233333\n0001111222333333\n0001112223333333\n0011112223333333\n0001112223333333\n0001111222333333\n0000111122233333\n0000011112223333\n0000001111122233\n0000000011111222\n0000000000011111\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000010000000\n0000000010000000\n0000000121000000\n0000001232100000\n0111122333221111\n0000001232100000\n0000000121000000\n0000000010000000\n0000000010000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000001100000000\n0001111100000000\n0111122200000111\n1112222200011122\n1122223300111223\n1122223300111223\n1112222200011122\n0111122200000111\n0001111100000000\n0000001100000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n3000000030000000\n0330000003300000\n0333033303330333\n0033300000333011\n0003001100030122\n0030011200301222\n3030012230301222\n3030112230301222\n0030112200301222\n0003011100030122\n0033301100333011\n0333033303330333\n0330000003300000\n3000000030000000\n0000000000000000\n\n1011111000000000\n3033333303330000\n1011111100330030\n1011111000330030\n0000000000330030\n0000000000330030\n0000000003333033\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0003100000000000\n0010000000000000\n0101310003033330\n0001130003030030\n0000131003030030\n0000113003033330\n0000013133030000\n0000001300000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001100001300130\n0012310013331333\n0122331001300130\n0133221000000000\n0013210000000000\n0001100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n2222222200000000\n2222222200001222\n0000000000011333\n0000000000013333\n0000000001111111\n0000000000021111\n0000000000220220\n0000000003223320\n0000000003221110\n0000000000220110\n0000000000021011\n0000000003333333\n0000000000011111\n0000000000001111\n0000000000000111\n0000000000000000\n\n2002000000000033\n0220000000000133\n1000000000000110\n3000000000000000\n1000000000330000\n0000000001330000\n2202000001100000\n3303000000000000\n1101000000000000\n1101000000000000\n0000000000000000\n3000000000000000\n1000000000000000\n0000000000000000\n0110000000000000\n1111000000000000\n\n2000000000030000\n0000100110000000\n0000000000000030\n0000030300000000\n0031010100230000\n2020000101010010\n0002101012100000\n0000023331000000\n2020101332000000\n0012010331200000\n0000201212010000\n0023010130003200\n0001030000301000\n0130003200300310\n0000000000000000\n0002000003000000\n\n0000000000000000\n0000020000000000\n0000010020000000\n0000000002013000\n0003200033121300\n0002100333210100\n0000000233210000\n0000000122110000\n0000331011110320\n0003332100200210\n0010332101220000\n0001221101120000\n0030111000100000\n0000000010000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0020000000000000\n0000000000001200\n0030202000200010\n2001320001003000\n0000100000300030\n0210003000100000\n1320200000000000\n0100300000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000003\n0000000000000003\n0000000300300301\n0000000200020201\n0000320200000030\n0000220100300020\n0000003100023011\n0000000100000231\n0032211132110011\n0000003100003213\n0000220100322100\n0000320200001130\n0000000200020101\n0000000300300201\n0000000000000303\n0000000000000003\n\n0000000030000000\n0100000001000000\n0010000000000000\n0001000000000000\n0000200200030013\n0000020000001022\n0000003022000012\n0000030313000111\n0000200000130111\n0000003000133122\n0000020000122222\n0000200200012233\n0001000000012233\n0010000000111222\n0100000000111111\n0000000000112222\n\n0001222102000000\n0022333100210000\n0123333100120000\n0123332300000000\n0122232300001200\n0112221230001320\n0111113223001121\n0011113323100013\n0000012211110133\n0000011121121133\n0000001122232233\n0012100132121223\n0023200032211122\n0012100022111112\n0000000011222211\n0000000012233321\n\n1223332302200000\n1233333313320000\n1233333313320000\n1122333201100000\n3122222100000000\n2311111200000000\n2233323222200011\n2123333233310123\n2122333233320223\n1222323133322231\n0123332233212331\n0123332222113112\n0122322111111112\n0112221113331112\n0011111033332111\n0001110033332111\n\n1122222200000022\n1233323300000011\n3333332101110000\n2333332101220000\n2333322301210000\n1222223300000000\n1111113300000000\n2111112300000221\n1111111200001133\n2233310100001112\n1233110022000111\n1111100023300000\n0111000023330000\n0000000022320000\n0000001122210000\n0000001211100000\n\n2102200002200000\n2233320313320000\n1133100112220000\n1110011001200000\n3200111000000000\n3320232100000033\n3310233100000012\n3210122000000112\n2110011000010111\n1100000000221122\n0000000000123222\n0001000000112333\n0011200000112233\n0002000000011223\n2000000000011232\n0000000000011222\n\n0001122100000000\n0001222100220000\n0001321202332000\n0000111101222000\n0000011100120000\n0022000130000000\n0232100132000220\n0222100122112332\n0011000222112333\n0000000211102233\n0000000121101222\n0000000022101122\n0000000022000111\n0000000021112222\n0000000021223322\n0000000011223333\n\n2223333300000000\n1222333300000000\n1112222300000000\n2221112200100000\n2222223301200000\n3332233302320001\n1332233112220012\n2232221111211122\n3321111321111331\n3321011121212321\n1210001121122221\n1110000011222211\n0000000022222222\n0000000023323222\n0000000033333322\n0000000033333322\n\n3333322200000000\n3332222200000000\n3322211200000020\n2222221100000233\n3332222211000020\n3332332131000000\n3312221110000000\n1111221010000000\n3311110000000000\n3300000020000000\n1000000310002000\n0000002212023200\n0000001211002000\n0000001121100000\n0000000121100000\n0000000011100000\n\n1100000000000000\n2100000000000000\n1100000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000020000\n0000000000132022\n3300000000010133\n3330000000000133\n2320000000000112\n2220000000000111\n1100000000220011\n0000000002231000\n\n0122200300000000\n0011001300000000\n0000011200000000\n0000011200000000\n0000011100000000\n0000011102300000\n0000001112330000\n0000000212221110\n0000001101102221\n0000012220012321\n0000012222013321\n0000012233112221\n0000011222121112\n0000001111122213\n0000000011123322\n0000000012233321\n\n2223112200000000\n2333133200000000\n2333333300000000\n2333333200000000\n2222122100000000\n1111111100000000\n1123311202300000\n2233333202200000\n3323322100000000\n3332211000000023\n3321100003200022\n2221020023120000\n2210132021030000\n1100020031000000\n0000000032110000\n0000000033211000\n\n3300233000000011\n3100020000000122\n2100000000000132\n1100230030112132\n1001233001122332\n0001222001332322\n0000110001233211\n0000000001222122\n0000000001123222\n0000000011233332\n0000000012233331\n0000000012233331\n0000000012223321\n0000000011222220\n0000000001112210\n0000000000111100\n\n1000000002200220\n1100000020022002\n2100000020003002\n2100000002023320\n2000000002022020\n1110000020000002\n2221000020022002\n3331003002200220\n3322000002200220\n3221000020022002\n2211033020000002\n1110133202022020\n1100122202023320\n0000012020003002\n0000000020022002\n3000000002200220\n\n0002200022221102\n0220022023322100\n0203002023322101\n2033200223322102\n2002200222221103\n0200002011111010\n0220022021102221\n0002200022022311\n0002200032011110\n0220022032111110\n0200002021011100\n2002200210000000\n2033200200000000\n0203002000000000\n0220022000000000\n0002200000000000\n\n1100000000000110\n2110000000001111\n1111000001101110\n1011000012112221\n1101000012122322\n2110000011123322\n3210000001112221\n2210000001011111\n2110000011100012\n1011000001111112\n1111000011122111\n2110000001132211\n2101000000112211\n1011000001111110\n0110000000111011\n0000000000000001\n\n0220022000022000\n2002200202200220\n2000000202000020\n0202202020022002\n0233202020023302\n2003000202003020\n2002200202200220\n0220022000022000\n0220022000022000\n2002200202200220\n2003000202003020\n0233202020023302\n0202202020022002\n2000000202000020\n2002200202200220\n0220022000022000\n\n2200000000000000\n1220110000000000\n1111121000000110\n0122012100001112\n1223112100111011\n1222111001211121\n0111011001111232\n2210121100110222\n2221122101101111\n2321121101211100\n2211011001211210\n1111010000111201\n1110111000011111\n0121111000000112\n2210110000000000\n1100000000000000\n\n0000000000000000\n0000000000000000\n0110000000000000\n2111000000000000\n1011000000021100\n0122100001111110\n1012100002122120\n1011110001123121\n1110110002111111\n1221010001212210\n1210100000012100\n0111100000000000\n1121000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000003332100000\n0333303321032000\n0222202210322100\n0000001103221100\n0000000032211100\n0000333322111100\n0001111111111000\n0000002222200000\n0033322111111100\n0333221111111110\n0302200110011010\n\n0000000000000000\n0000000001111313\n0000000000000000\n0000000000011111\n0000000010011312\n0000222210011312\n0000111110011312\n0000000010011312\n0000222210011312\n0000222210011312\n0000222200000000\n0020222200012121\n0010333300012121\n0200222200000000\n0120333333333333\n0020333331131311\n\n0000000000000000\n1133333300000000\n0000000000330000\n1111133300220000\n0022203300003300\n0022203300002203\n0022203300000023\n0022203300000022\n0022203300000011\n0022203300000000\n0000000000003333\n1222333300011111\n1222333300000022\n0000000000333221\n3333333303332211\n3331133303022001\n\n0000000000000000\n0000023003330000\n0000023003000333\n0000002303330303\n0000002300030303\n0000000000030303\n0000003303330333\n0000002200000000\n0000001100000000\n0000000000000000\n0000333300000000\n0001111100000000\n0000002200000000\n0033322100000000\n0333221100000000\n0302200100000000\n\n0000000000000000\n0000000000000000\n0333033300000000\n0303030300000000\n0303030300000000\n0303030300000000\n0333033300000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000001100\n0000000000112230\n0000000000001100\n\n0000000000000000\n0000000000000000\n0000110000001100\n0001131000011110\n0001310000033100\n0000101300000111\n0022010300022103\n0022010300022103\n0022010300022103\n0022010300022103\n0000101300000111\n0001310000033100\n0001131000011110\n0000110000001100\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0011000000001310\n0111100000013310\n0011100000013310\n1101000000010011\n3010200000002201\n3010200000002201\n3010200000002201\n3010200000002201\n1101000000010011\n0011100000013310\n0111100000013310\n0011000000001310\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0110000000000001\n1111000000000013\n0011000000000013\n1101000000000110\n1010000000000102\n1010000000000102\n1010000000000102\n1010000000000102\n1101000000000110\n0011000000000013\n1111000000000013\n0110000000000001\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n1000000000000000\n3100000000000000\n1100000000000000\n0110000000000000\n2010000000000000\n2030000000000000\n2030000000000000\n2010000000000000\n0110000000000000\n1100000000000000\n3100000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000022\n0000000000002222\n0000000000022220\n0000000000022000\n0000000000222000\n0000000000220000\n0000000000220000\n0000000000222000\n0000000000032000\n0000000000032220\n0000000000003322\n0000000000000022\n0000000000000000\n0000000000000000\n\n1221000000111100\n2322000001222210\n2222000012232221\n1221000012322221\n0000000012222221\n0000000011222211\n0000000001111110\n0000000000111100\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0002000000000200\n2002002002000200\n0211120000211100\n0113110000113110\n0131110000131110\n0111110022111110\n0011100000011100\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0200000000000000\n0021110000000000\n0011311000000000\n2213111000000000\n0011111000000000\n0021110000000000\n0200000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n[CHR3] CH16\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000002\n0000000000000020\n0000000000000020\n0000000000000200\n0000000000000222\n0000000000000022\n0000000000000022\n0000000000000200\n0000000000002000\n0000000000020000\n0000000000200000\n0000000002000000\n0000000020000000\n\n2220000000222220\n0022200002000002\n0002000020000002\n0002000000000002\n0020000000000002\n0020000000000020\n0020000000000020\n0200000200000020\n0200222022000020\n0222220000000200\n0000200000000200\n0000200000000200\n0002000000000200\n0002000000000200\n0002000000000200\n0002222200002000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000111111\n0000000012333333\n0000000012222222\n0000000000111111\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000002000\n1111001100002000\n3332033300002000\n2222022200002000\n1111001100020000\n0000000000020000\n0000000000020000\n0000000000020000\n0000000000020000\n0000000000002000\n0000000000002000\n0000000000002000\n0000000000000200\n0000000000000200\n0000000000000200\n0000000022222200\n\n0000000000222200\n0000000202222222\n0000002002000000\n0000002002000000\n0000020002222000\n0000020020000000\n0000200020020000\n0002222220000000\n0000222020000000\n0000220002222222\n0000220000002000\n0000200000020000\n0002200000020000\n0002200000200000\n0022000000200000\n0022000000222222\n\n2222222000000200\n0000000200000200\n0000000200000200\n0000000200000200\n0000000200002000\n0000000200022000\n0000000200202000\n2200000200202000\n2222200222002000\n0220002020000200\n0000002000000200\n0000002000000020\n0000002000000020\n0000002000000020\n0000002000000020\n0000020022222220\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000001\n0000000000000012\n0000000000000022\n0000000000002333\n0111000000333330\n1213111133322211\n0000000020012112\n0000000032233332\n0000000023322123\n0000000001221233\n0000000000011331\n0000000000003311\n0220022200023110\n2233223300221210\n\n2310001000000233\n3320011000033311\n3133332003332110\n1111113333211110\n0001111121100132\n0011011211000122\n0110001210002132\n1100012300022301\n0000000022001222\n0000000000002222\n0000000000022210\n0000000002323200\n0000003322233200\n0000033223332201\n0000332111133111\n0003322111313000\n\n1213111133322211\n0111000000333330\n0000000000002333\n0000000000000022\n0000000000000012\n0000000000000001\n0000000000000000\n0000000000000000\n2233223300221210\n0220022200023110\n0000000000003311\n0000000000011331\n0000000001221233\n0000000023322123\n0000000032233332\n0000000020012112\n\n1100012300022301\n0110001210002132\n0011011211000122\n0001111121100132\n1111113333211110\n3133332003332110\n3320011000033311\n2310001000000233\n0003322111313000\n0000332111133111\n0000033223332201\n0000003322233200\n0000000002323200\n0000000000022210\n0000000000002222\n0000000022001222\n\n0000222202000022\n0000200020000222\n0002000020000000\n0002000020000000\n0002000020000022\n0020000020000000\n0020000020000002\n0020222220000000\n0022222002000000\n0020200202222222\n0020000200200000\n0200000200200000\n0200000202000000\n0200000202000000\n0200000202000000\n0200000202222222\n\n0222222200200000\n2200000000200000\n2000000000020000\n2000000000020000\n2000000000020000\n2000000000020000\n2000000000020000\n0200000000002000\n0200000000002000\n0200000000002000\n0200000000002000\n0200000000002000\n0020000000020000\n0020000000020000\n0020000000020000\n0020000000022222\n\n0000000033333333\n2000000033333333\n0200000033333333\n0020000033333333\n0020000033333333\n0002000033333333\n0002000033333333\n0020000033333333\n0002000000000000\n0002000000000000\n0000200000100000\n0000020000000000\n0000020000000000\n0000002000000000\n0000002000000000\n0000002000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000001000000\n0000100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000001000010000\n0000000000000000\n\n2100000000000000\n1210000000000000\n0121200000000011\n0013120020000033\n0021310032000123\n0002121032222211\n0000012123111111\n0000001203200110\n0000001200000000\n0000012100000022\n0002121000000220\n0021310000021211\n0013120031212211\n0121200023312100\n1210000000232211\n2100000000023322\n\n0000001221000002\n0000222132000003\n0013311032111132\n0123210031111320\n1232132120003220\n2321002110022021\n3300001200230012\n3000011101310012\n2100000233111111\n2210002211120003\n1221122200112023\n0112110100011232\n1111000300001321\n1001101300023221\n1001103200223122\n2100133102231032\n\n3322221210000000\n3202200111000000\n1000221112210000\n0011121121122210\n1111120001111222\n1100020000110001\n0000020000011000\n2000220020001100\n3211222200000000\n2311001200000000\n1321110023000000\n1231111023300000\n0231001111321013\n0230001122232111\n1230001002223210\n2320001022102310\n\n0000000000221210\n0000000000023110\n0000000000003311\n0000000000011331\n1000000001221233\n3110000023322123\n2212222232233332\n0311111120012112\n0000000011000123\n0000000001100012\n0000000000110112\n0000000000011111\n0000000011111133\n3100000131333320\n2312222233200110\n0231111323100010\n\n2220222102301100\n2002210000321000\n0111000000132000\n2000000001123200\n1000000011001332\n1000000010000112\n0000000000000000\n0000000000000000\n0000000000120222\n0000000000210001\n1000000002200012\n1000000012000121\n2000000021112200\n0111000011220000\n2002210000000000\n2220222100000000\n\n2000110003111112\n0001100022122222\n0011000131100010\n0111122210000000\n2112221000000000\n1221000000000000\n1100000000000000\n1000000000000000\n2210231002311113\n0222321023122222\n2223211131000001\n1132101300000000\n2330000000000000\n2300000000000000\n0000000000000000\n0000000000000000\n\n2001211230000111\n3223333233000012\n2332212323210021\n0122123312321321\n0001133101232100\n0000331100012332\n0002311000000000\n0022121000000000\n2310001021001331\n3320011010011032\n3133332010021013\n1111113311310003\n0001111133111122\n0011011221112211\n0110001200000000\n1100012300000000\n\n0131001220002200\n0023001200000200\n1002202111000200\n2000322011111200\n3111112000111211\n0200001232002211\n0000000023222001\n0000000000232212\n0223103223200010\n0022312212300010\n0002322102300011\n0000232102310011\n0012123212311110\n0221001313211100\n0000000023110012\n0000000032112222\n\n0000002000002222\n0000002000002000\n0000000200020000\n0000000200020000\n0000000200020000\n0000000200200000\n0000000200200000\n0000200200200000\n0000220200200000\n0000022200200000\n0000020000200000\n0000020002000000\n0000002002000000\n0000002002000000\n0000002002000000\n2222222002000000\n\n0200000000000000\n2000000022222200\n2000000022000220\n2000000022000220\n2000000022000220\n2000000022222200\n2000000022000000\n2000000022000000\n0200000022222000\n0200000011122220\n0020000011111122\n0020000011333311\n0200000013333333\n0200000013311113\n0200000011333111\n0222222221113333\n\n2221100000000000\n2222211200000000\n1000123200000000\n1100232222000000\n0112320012200000\n0013200031220000\n0032100033122000\n0230110033112200\n0000000033112200\n2200000031111220\n2222000011331220\n1212220013333120\n1200022113113322\n0220001223311322\n0021000121333312\n0012022221133112\n\n0000000200000001\n0000000200000023\n0000002200000333\n0000002200233320\n0000022233321000\n0000222100000000\n0002211300000000\n2221113300000000\n0000000033331100\n0000000033210000\n0000000020000000\n0000000000000000\n0010022200013333\n0000333333333111\n0333200011110001\n0000000000000013\n\n0000000022200000\n0000000011222200\n0000000013331222\n0000002233333112\n0000022133113311\n0000221313311331\n0002213311333331\n0022113322113311\n0002222200000000\n0222211100000000\n2211111100000000\n1133331122000000\n3333333112200000\n3111133111220000\n1113331111122200\n3333111213331222\n\n0000022200000000\n0002221100000000\n0222111100000000\n2213331100000002\n2133333100012122\n1331133100121220\n3311331102310220\n3333311113101200\n0000000001222003\n0000000002220023\n0000000022300032\n0000000023200332\n0000000003201322\n0000000103203311\n0000012202213111\n0010222112213111\n\n0320011000011210\n2311111100012200\n3222221100112200\n3200012300112201\n2000003300122101\n0000001101122111\n0000000001222111\n0000000001221322\n0002332211132111\n0023221111032211\n2331210011023322\n3121221110023333\n0002121111233332\n0000022011333222\n0000002213332221\n0000000023332111\n\n1221110021113333\n1122111011333111\n1111221113311113\n3333323113333333\n3333332211333311\n2111123311111122\n1111111311122220\n1111111222222000\n0000000000000031\n0000000000000130\n0000000000001310\n0000000000013000\n3000000000031000\n2100000000130000\n3111000000310000\n3222111000300000\n\n0022113322221111\n0221111300022211\n0221331100000222\n0213333100000002\n2233113100000000\n2231133200000000\n2133331200000000\n2113311200000000\n3311122233333111\n3112200033113311\n1222000013311331\n2220000021333331\n2200000022133311\n2200000002221111\n2000000000022211\n2000000000000222\n\n1333122223102201\n1112220022102211\n1122000032112110\n1220000031112000\n2200000031012001\n0000000031022011\n0000000031020113\n0000000031221221\n3233110010231200\n3220000000231000\n2100000002310000\n1100000012110000\n0000000013100000\n0000000021100000\n0000000010000000\n0000000000000000\n\n2221113311213222\n0002211312133313\n0000222121133333\n0000022211333122\n0000002233333312\n0000002233333331\n0000000222112233\n0000000211111223\n0000000023221111\n0000000133211110\n0000000122111000\n0000001123110000\n0000111223100000\n0011122222320000\n0011123332332222\n0111233233333333\n\n1000001200000000\n0000001221100000\n0000012322121000\n0000123322221110\n0001233333222110\n0113333333322211\n1323322233322221\n3322211133332222\n3322221121133112\n3333322221333312\n3333333223311322\n3333333313113322\n3333333313333120\n3333333311331220\n2222333331111220\n1111223333112200\n\n1000000000032000\n3300000002320000\n1330000023200000\n3130000020000000\n1332000000000000\n1123000000000000\n1113000000000000\n0113000000000000\n0022310000011210\n1223010100001210\n0033211000001220\n0322223300001220\n3333322000000210\n3311111000000211\n3301100000000113\n3311000000000113\n\n0132110000000000\n0131100100000000\n0321001200000000\n1321101200000000\n3112111100000000\n3002111000000000\n3001210000000000\n1001210012022111\n0000000000000000\n0000000000000000\n0000000000000001\n0000000000011111\n0000000011111112\n0000000032222223\n0002203333220332\n0000011123331300\n\n0000000111111223\n0001111111000223\n1112223310000223\n1233223200000223\n2320002200001223\n3200022200002233\n2222222200012333\n0000222200022333\n1122221133333332\n2222211133333332\n2222111133333322\n2221111033333322\n2211110033333322\n2111000033333332\n1110000033333333\n1100000032222333\n\n2221111133333222\n2000000023332332\n0000000022332223\n0000000022332212\n0000000022332111\n2000000022332111\n2200000023322011\n3321000033322001\n1111112211000000\n0011111221100000\n0000111122100000\n0000011122210000\n0000001122210000\n0000000112220000\n0000000211221000\n0000002211121000\n\n0023000000000000\n0123100000000000\n0122110000000000\n3221121000000000\n1233112120000000\n1122231123200000\n3210023202320000\n0021012300032000\n3311000000000113\n3301100000000121\n3311111000000121\n3333322000000120\n0322223300000211\n0033211000001211\n1223010100001211\n0022310000001212\n\n1011121011111111\n0010131100333121\n0110121100000211\n0110012200001111\n0100113200023333\n1112223133321100\n1233113000000000\n3300013000000000\n0000033311333000\n0000000011133300\n0000000011111332\n0000000011211233\n0003333132231133\n0000003300011122\n0000000000011112\n0000000003330032\n\n0000232200223333\n0002232202333322\n2022333323333222\n2223332233332220\n3333322233222000\n3333221133221000\n2232211032220000\n2232211032200000\n1100000022222222\n1100000022111112\n2100000100001111\n3200002200000001\n2322233300000000\n2233333300000000\n0123333300000000\n0001333300000000\n\n2333322233322000\n2233333333332000\n1233333333332100\n1223333322233200\n0113333311233200\n0112333311123200\n0011233301112310\n0011233300112320\n2222333311122000\n3333333311112100\n3333333301112100\n3333332201112100\n3333322100112100\n3333211100112100\n3332100000112100\n3332000000112100\n\n0012110000000000\n0012210000000000\n1011210000000000\n1010210000000000\n1010221000000002\n1110131100000222\n1110130100022211\n0210121022221111\n3210000000001233\n1321000000001220\n0131000000012200\n0023100000121100\n0003100000111100\n0003200000211100\n1011300001211200\n1111310001201200\n\n1000013000000000\n1000113000000000\n1100113033321100\n1101113000023333\n0101113000001111\n0111031000000211\n0110030000333121\n0110130011111111\n0000000003330032\n0000000000011112\n0000003300011122\n0003333132231133\n0000000011211233\n0000000011111332\n0000000011133300\n0000033311333000\n\n1223211022100000\n2123221122000000\n2223321122000000\n3332321122000000\n3112223122000000\n1111212322000000\n1101211132200000\n0000121132200000\n0000233322222222\n0000123311111111\n1000023311333331\n1100033313311133\n1110233313311133\n3112333311333331\n3333333311111111\n2333333322222222\n\n0011233300112320\n0011133300112331\n0011133300112323\n0011133300122233\n0011133322222223\n0111233322222223\n1111233333221123\n1112333222200112\n3332000001112100\n3333000001121100\n3333200011111000\n3333322021211000\n3333332221110000\n3333333321110000\n3333333331100000\n0001233332100000\n\n0120120022113311\n0121120011333331\n0021110013311331\n0011110033113311\n0012110033333112\n0001220013331222\n0000122011222200\n0000123322200000\n0110130002101210\n0110030011101301\n0111031011101311\n0101113010102210\n1101113010102100\n1100113010112100\n1000113000122100\n1000013000121100\n\n1111310012022111\n1011300000000000\n0003200000000000\n0003100000000000\n0023100000000000\n0131000000000000\n1321000000000000\n3210000000000000\n0000011123331300\n0002203333220332\n0000000032222223\n0000000011111112\n0000000000011111\n0000000000000001\n0000000000000000\n0000000000000000\n\n0000121133320000\n0000021133332000\n0001122233333300\n2331112203333333\n1123333300333333\n1111111300113333\n0111111100111333\n0000111100011333\n1333333300000011\n1233233300001111\n1232200301111112\n2232100022222233\n2233100033333333\n3333100033333333\n2333310033333333\n1222330033333333\n\n1123330022000112\n1233320032100112\n3333300033100112\n3333300013201122\n3333320013321122\n3333330013322222\n3333332013322222\n3333333033322222\n0001113332000000\n0000111222000000\n0000001121000000\n0000001120000000\n0000001110000000\n0000001100000000\n0000011100000000\n0000111100000000\n\n0000121200000000\n0000121100000000\n0000121100000000\n0000021120000000\n0000012020000000\n0000012121000000\n0000012112100000\n0000011311200000\n3300013000210123\n1233113032100232\n1112223111222311\n0100113212331121\n0110012232211210\n0110121101221100\n0010131101231000\n1011121000230000\n\n1210110031221221\n2110100031020113\n1111000031022011\n1011000031012001\n1001000031112000\n1001000032112110\n1011000022102211\n1011000023102201\n0000000000000000\n0000000010000000\n0000000021100000\n0000000013100000\n1100000012110000\n2100000002310000\n3220000000231000\n3233110010231200\n\n2113311211111223\n2133331232112233\n2231133233333333\n2233113133333333\n0213333111333333\n0221331121133333\n0221111312133333\n0022113311213223\n1111233233333333\n0011123333332222\n0001122233320000\n0000011233100000\n0000001133110000\n0000000133111000\n0000000133211110\n0000000033322111\n\n3333333333332222\n1333333333322221\n0113333333322211\n0001233333222110\n0000123322221110\n0000012322121000\n0000001221100000\n1000001200000000\n1111223333112200\n3322333333122000\n3333333331220000\n3333333312200000\n3333333322000000\n3333333200000000\n3333322200000000\n3322221100000000\n\n0000011310110000\n0000011310110000\n0000021110010000\n0000021010010000\n0000122010110000\n0000122011110000\n0000121021101000\n0001121012101100\n1001210001130000\n3001210011130000\n3002111011230000\n3112111113320000\n1321101231300000\n0321001213300000\n0131100133000000\n0132110010000000\n\n1120000013101200\n1210000002310220\n2100000000121220\n2000000000012122\n2000000000000002\n0000000000000000\n0000000000000000\n0000000000000000\n0010222112213111\n0000012202213111\n0000000103203311\n0000000003201322\n0000000023200332\n0000000022300032\n0000000002220023\n0000000001222003\n\n0022113301221322\n0002213301222111\n0000221301122111\n0000022100122101\n0000002200112201\n0000000000112200\n0000000000012200\n0000000000011210\n3333111223332211\n1113331113333222\n3111133111333332\n3333333111233333\n1133331110023333\n2211111111023322\n0222211111032211\n0002222211132111\n\n1111111200000013\n1111111311110001\n2222233233333111\n3333322200013333\n3333221100000000\n1111221120000000\n1122111033210000\n1221110033331100\n3222111000300000\n2111000000310000\n2100000000130000\n1000000000031000\n0000000000013000\n0000000000001310\n0000000000000130\n0000000000000031\n\n0111223303200000\n0002333303320000\n0023333303331000\n1133333303333300\n0001111100000001\n0003333303333033\n0002020200000011\n0002020201111311\n0002020202222322\n0002020200000022\n0002222202222022\n0001111100000002\n1112222201111100\n0022222202222000\n0002222202220000\n0111222202000000\n\n0000000000000000\n0000000000000000\n0221000000000000\n0222100002222000\n0333330001111200\n0000002203333302\n0333301101111121\n0111133301111311\n0222232202222322\n0000002200000022\n0111102201111002\n0111110000000200\n0222200002222200\n0222000002222000\n0000000000000000\n0000000000000000\n\n0111223300000000\n0002333300000000\n0023333300000000\n1133333300000000\n0001111100000000\n0003333301111002\n3302020201333301\n3302020202111131\n3302020202111132\n3302020202222202\n0002222202222002\n0001111100000000\n1112222200000000\n0022222200000000\n0002222200000000\n0111222200000000\n\n2000000000000000\n2000000000000001\n2200000000000000\n2200000033321000\n2220000000233320\n1222000000000333\n3112200000000023\n3311122200000001\n0000000000000000\n0333200000000000\n0000333300000000\n0010022200000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000101110002\n0000000200111123\n0000000000011230\n0110000000003220\n0120000000003011\n0000000000003011\n0000000000000221\n0000000200000230\n0000000300000023\n0000000000000000\n0120000000000000\n0110000000000000\n0000000000000000\n0000000000000000\n0000001200000000\n0000001100000000\n\n0111000000000000\n0111122220000000\n1111111122220000\n1111111111133333\n1111111111111110\n0000220000220000\n1111111111111100\n1111111110000000\n0111000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0013110000000000\n0001331100000000\n0000133311000000\n0000013333110000\n0000001111111022\n0000303333333102\n0000303333333333\n0000301111111111\n0000020333333333\n0000023033333111\n0000002301111000\n0000000201000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n2000000000033111\n2221000000003330\n3333333300000333\n1113310000000033\n3311000000000011\n0000000000003013\n0000000000003013\n0000000000003011\n0000000000000203\n0000000000000303\n0000000000000303\n0000000000000201\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n1100000000000000\n1111110000000000\n3011111111100000\n3330222223333300\n1111122222200000\n3333302222223333\n3333333333333111\n1111111111300000\n3333333310000000\n3333111000000000\n3110000000000000\n1000000000000000\n\n0000000000000000\n0000000000000000\n0000001111000000\n0000113110000000\n0001331101111000\n0003311011331100\n0013111001133110\n0013310220113110\n0011310220111310\n0001111001013110\n0001110113101100\n0000001133101000\n0001113331100000\n0000111111000000\n0000001100000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000111000000\n0001011133310000\n0011011331331000\n0011011111131000\n0113101001113100\n0113110220011100\n0013310220100000\n0011331001110000\n0001110111310000\n0000001113310000\n0000113133110000\n0000011311100000\n0000001111000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000303000000\n0000223303330000\n0000233303333000\n3221022202222203\n3221011101111101\n0000111101111100\n0000221101110000\n0000000101000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000011101110000\n0000133301111000\n0000222220200000\n1111111110330300\n0022222011110203\n0022003311111101\n1133333311332200\n0000112212221100\n0000111101111000\n0000011101110000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000001100000000\n0000013301110000\n0000133301111000\n0001222202111100\n2222333330320000\n0012201110110300\n0023222000110203\n0022222000110101\n0012201110110100\n2222333310333200\n0001122202222100\n0000111101111000\n0000011101110000\n0000001100000000\n0000000000000000\n\n0000001300000000\n0000013301110000\n0000133301111000\n0001322201111100\n2222222202220000\n1111333300300000\n0032001130110300\n0333222010110303\n0333222000110201\n0032001110110100\n1111222210100000\n2222111101110000\n0001222202222200\n0000111101111000\n0000011101110000\n0000001100000000\n\n0000000000000000\n0000300330010000\n0000302222010000\n0001322222211100\n0011310130113110\n0111301132113320\n0111311122113320\n0111310000113320\n1001301132013102\n1100001132000023\n1100000000000023\n1000001132000002\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001012332000000\n0000113333033000\n0022211133022300\n0232001111000100\n0220112111000000\n3020132200000000\n0300111022000000\n0133110132020000\n0111330110230000\n0011113010100000\n0011111000100000\n0001110000000000\n0000000000000000\n0000111000000000\n0000011100000000\n0000000000000000\n\n0000001100000002\n2111111000000021\n0011000000000211\n0000001100002112\n0000010000001131\n0000020000000111\n0000020000111010\n0000030011111010\n0000030011111131\n0000020030033311\n0000020000000000\n0000010001101101\n0000001110010010\n0011000020020020\n2111111020020020\n0000001130030030\n\n0000000011002020\n0000000112220200\n0000001110002001\n0000011102220001\n0000111310000010\n1122213101111110\n0000101000000000\n0001000102200200\n1020001102200200\n1100013100000000\n3110121001111110\n1101210010000010\n1012100002220001\n0131000210002001\n0110002012220200\n0100020211002020\n\n0100020010000000\n0100101010022222\n0101020100200000\n0010222022001111\n0110232000111122\n0110000000111222\n0111111101121222\n0133222301231222\n0011111101231222\n0000000001121222\n0022222000111222\n0200000000111122\n2022222022001111\n0200000000200000\n2003111110022222\n0113111110000000\n\n0100000000011111\n0101110020000000\n0101111102000000\n3301331000200000\n1101110211001111\n1101102001000121\n1101020230100111\n3110202030101121\n1102020130101121\n0020201130100111\n2202000301000121\n0020110011001111\n2200000000200000\n0011111102000000\n0100000020000000\n0112221100011111\n\n0100000000001331\n1000000000000220\n0000000011110220\n0000000000000333\n0000201311110110\n0001230100000110\n0011022011110220\n0203102200002322\n1030111000002322\n3302010011110220\n3310200000000110\n3111000011110110\n0110120000000333\n0001110011110220\n1011110000000220\n1113111000001331\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000001\n0000000000001112\n0000000111112233\n0001111222333333\n0000000111112233\n0000000000001112\n0000000000000001\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000011\n0000000000011122\n0000000000112223\n0000000011122333\n0000011112223333\n0011113322233333\n0000011112223333\n0000000011122333\n0000000000112223\n0000000000011122\n0000000000000011\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000011111\n0000000011111222\n0000001111122233\n0000011112223333\n0000111122233333\n0001111222333333\n0001112223333333\n0011112223333333\n0001112223333333\n0001111222333333\n0000111122233333\n0000011112223333\n0000001111122233\n0000000011111222\n0000000000011111\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000010000000\n0000000010000000\n0000000121000000\n0000001232100000\n0111122333221111\n0000001232100000\n0000000121000000\n0000000010000000\n0000000010000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000001100000000\n0001111100000000\n0111122200000111\n1112222200011122\n1122223300111223\n1122223300111223\n1112222200011122\n0111122200000111\n0001111100000000\n0000001100000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n3000000030000000\n0330000003300000\n0333033303330333\n0033300000333011\n0003001100030122\n0030011200301222\n3030012230301222\n3030112230301222\n0030112200301222\n0003011100030122\n0033301100333011\n0333033303330333\n0330000003300000\n3000000030000000\n0000000000000000\n\n1011111000000000\n3033333303330000\n1011111100330030\n1011111000330030\n0000000000330030\n0000000000330030\n0000000003333033\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0003100000000000\n0010000000000000\n0101310003033330\n0001130003030030\n0000131003030030\n0000113003033330\n0000013133030000\n0000001300000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001100001300130\n0012310013331333\n0122331001300130\n0133221000000000\n0013210000000000\n0001100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n2222222200000000\n2222222200001222\n0000000000011333\n0000000000013333\n0000000001111111\n0000000000021111\n0000000000220220\n0000000003223320\n0000000003221110\n0000000000220110\n0000000000021011\n0000000003333333\n0000000000011111\n0000000000001111\n0000000000000111\n0000000000000000\n\n2002000000000033\n0220000000000133\n1000000000000110\n3000000000000000\n1000000000330000\n0000000001330000\n2202000001100000\n3303000000000000\n1101000000000000\n1101000000000000\n0000000000000000\n3000000000000000\n1000000000000000\n0000000000000000\n0110000000000000\n1111000000000000\n\n2000000000030000\n0000100110000000\n0000000000000030\n0000030300000000\n0031010100230000\n2020000101010010\n0002101012100000\n0000023331000000\n2020101332000000\n0012010331200000\n0000201212010000\n0023010130003200\n0001030000301000\n0130003200300310\n0000000000000000\n0002000003000000\n\n0000000000000000\n0000020000000000\n0000010020000000\n0000000002013000\n0003200033121300\n0002100333210100\n0000000233210000\n0000000122110000\n0000331011110320\n0003332100200210\n0010332101220000\n0001221101120000\n0030111000100000\n0000000010000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0020000000000000\n0000000000001200\n0030202000200010\n2001320001003000\n0000100000300030\n0210003000100000\n1320200000000000\n0100300000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000003\n0000000000000003\n0000000300300301\n0000000200020201\n0000320200000030\n0000220100300020\n0000003100023011\n0000000100000231\n0032211132110011\n0000003100003213\n0000220100322100\n0000320200001130\n0000000200020101\n0000000300300201\n0000000000000303\n0000000000000003\n\n0000000030000000\n0100000001000000\n0010000000000000\n0001000000000000\n0000200200030013\n0000020000001022\n0000003022000012\n0000030313000111\n0000200000130111\n0000003000133122\n0000020000122222\n0000200200012233\n0001000000012233\n0010000000111222\n0100000000111111\n0000000000112222\n\n0001222102000000\n0022333100210000\n0123333100120000\n0123332300000000\n0122232300001200\n0112221230001320\n0111113223001121\n0011113323100013\n0000012211110133\n0000011121121133\n0000001122232233\n0012100132121223\n0023200032211122\n0012100022111112\n0000000011222211\n0000000012233321\n\n1223332302200000\n1233333313320000\n1233333313320000\n1122333201100000\n3122222100000000\n2311111200000000\n2233323222200011\n2123333233310123\n2122333233320223\n1222323133322231\n0123332233212331\n0123332222113112\n0122322111111112\n0112221113331112\n0011111033332111\n0001110033332111\n\n1122222200000022\n1233323300000011\n3333332101110000\n2333332101220000\n2333322301210000\n1222223300000000\n1111113300000000\n2111112300000221\n1111111200001133\n2233310100001112\n1233110022000111\n1111100023300000\n0111000023330000\n0000000022320000\n0000001122210000\n0000001211100000\n\n2102200002200000\n2233320313320000\n1133100112220000\n1110011001200000\n3200111000000000\n3320232100000033\n3310233100000012\n3210122000000112\n2110011000010111\n1100000000221122\n0000000000123222\n0001000000112333\n0011200000112233\n0002000000011223\n2000000000011232\n0000000000011222\n\n0001122100000000\n0001222100220000\n0001321202332000\n0000111101222000\n0000011100120000\n0022000130000000\n0232100132000220\n0222100122112332\n0011000222112333\n0000000211102233\n0000000121101222\n0000000022101122\n0000000022000111\n0000000021112222\n0000000021223322\n0000000011223333\n\n2223333300000000\n1222333300000000\n1112222300000000\n2221112200100000\n2222223301200000\n3332233302320001\n1332233112220012\n2232221111211122\n3321111321111331\n3321011121212321\n1210001121122221\n1110000011222211\n0000000022222222\n0000000023323222\n0000000033333322\n0000000033333322\n\n3333322200000000\n3332222200000000\n3322211200000020\n2222221100000233\n3332222211000020\n3332332131000000\n3312221110000000\n1111221010000000\n3311110000000000\n3300000020000000\n1000000310002000\n0000002212023200\n0000001211002000\n0000001121100000\n0000000121100000\n0000000011100000\n\n1100000000000000\n2100000000000000\n1100000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000020000\n0000000000132022\n3300000000010133\n3330000000000133\n2320000000000112\n2220000000000111\n1100000000220011\n0000000002231000\n\n0122200300000000\n0011001300000000\n0000011200000000\n0000011200000000\n0000011100000000\n0000011102300000\n0000001112330000\n0000000212221110\n0000001101102221\n0000012220012321\n0000012222013321\n0000012233112221\n0000011222121112\n0000001111122213\n0000000011123322\n0000000012233321\n\n2223112200000000\n2333133200000000\n2333333300000000\n2333333200000000\n2222122100000000\n1111111100000000\n1123311202300000\n2233333202200000\n3323322100000000\n3332211000000023\n3321100003200022\n2221020023120000\n2210132021030000\n1100020031000000\n0000000032110000\n0000000033211000\n\n3300233000000011\n3100020000000122\n2100000000000132\n1100230030112132\n1001233001122332\n0001222001332322\n0000110001233211\n0000000001222122\n0000000001123222\n0000000011233332\n0000000012233331\n0000000012233331\n0000000012223321\n0000000011222220\n0000000001112210\n0000000000111100\n\n1000000002200220\n1100000020022002\n2100000020003002\n2100000002023320\n2000000002022020\n1110000020000002\n2221000020022002\n3331003002200220\n3322000002200220\n3221000020022002\n2211033020000002\n1110133202022020\n1100122202023320\n0000012020003002\n0000000020022002\n3000000002200220\n\n0002200000000011\n0220022021111110\n0203002000110000\n2033200200000011\n2002200200000100\n0200002000000000\n0220022000000000\n0002200000000000\n0002200000000000\n0220022000000000\n0200002000000000\n2002200200000100\n2033200200000011\n0203002000110000\n0220022021111110\n0002200000000011\n\n0111100010000000\n1122110010022222\n1232210000200000\n1222210022000000\n1122110000000000\n0111100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000022000000\n0000000000200000\n0000000010022222\n0000000010000000\n\n0220022000022000\n2002200202200220\n2000000202000020\n0202202020022002\n0233202020023302\n2003000202003020\n2002200202200220\n0220022000022000\n0220022000022000\n2002200202200220\n2003000202003020\n0233202020023302\n0202202020022002\n2000000202000020\n2002200202200220\n0220022000022000\n\n0000000200000002\n0000002100000021\n0000021100000211\n0000211200002112\n0000113100001131\n0000011100000111\n0011101000111010\n1111101011111010\n1111113111111131\n3003331130033311\n0000000000000000\n0110110101101101\n1001001010010010\n0002002000000020\n0002002000000020\n0003003000000030\n\n0000000211002020\n0000002112220200\n0000021110002001\n0000211202220001\n0000113110000010\n0000011101111110\n0011101000000000\n1111101000000000\n1111113100000000\n3003331100000000\n0000000001111110\n0110110110000010\n1001001002220001\n0000000010002001\n0000000012220200\n0000000011002020\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000003332100000\n0333303321032000\n0222202210322100\n0000001103221100\n0000000032211100\n0000333322111100\n0001111111111000\n0000002222200000\n0033322111111100\n0333221111111110\n0302200110011010\n\n0000000000000000\n0000000000001310\n0000000000000331\n0000000000000111\n0000000000000111\n0000001100000111\n0000011100101013\n0000122101313013\n0001222113111111\n0011231011110001\n0012320011102200\n0012210001023220\n0012100000002200\n0011000000000000\n0001000011310111\n0012100011310111\n\n0111313300000000\n0111313300000000\n0022222200330000\n0222223300220000\n0222230300003300\n1022222200002203\n3102222200000023\n3100002200000022\n1111310200000011\n1113330000000000\n0113110200003333\n0111102200011111\n0011100200000022\n0000000000333221\n1131313103332211\n1131313103022001\n\n0000000000011111\n0000023020000000\n0000023002000000\n0000002300200000\n0000002300001111\n0000000000000121\n0000003300000111\n0000002200001121\n0000001100001121\n0000000000000111\n0000333300000121\n0001111100001111\n0000002200200000\n0033322102000000\n0333221120000000\n0302200100011111\n\n0000000100000000\n0000001200000000\n0011002100000000\n0122000000000000\n0121000000000000\n0000000200000000\n0000020000000000\n0000000300000000\n0100000300000000\n1210020000000000\n1120000200000000\n0110000000000000\n0000000000000000\n0000012100001100\n0000011200112230\n0000011100001100\n\n0000000000000000\n0000001110000000\n0000011211111000\n0000011222211100\n0001111222222110\n0012122111222210\n0011221000121110\n0011220333012110\n0011220333012211\n0001121000122221\n0001122111222111\n0001122222221111\n0001211111221110\n0001111111121100\n0000110011111000\n0000000001110000\n\n0000000000000000\n0000000110000000\n0000001111001100\n0000001121111110\n0000011222112210\n0001112111222110\n0011121000122110\n0011210333012210\n0011210333012221\n0001121000122111\n0001122111211111\n0001111222111110\n0001111112111100\n0001111112111000\n0000111111111000\n0000000011110000\n\n0000000000000000\n0000001100011000\n0000011110121100\n0000012211221100\n0000112222221100\n0011112111211100\n0111221000121100\n0112210333012100\n0011210333012110\n0011221000122210\n0011222111211110\n0011222222111100\n0112222121111000\n0112211121110000\n0111111112110000\n0011100011100000\n\n0000001100001110\n0000011210012111\n0110011210122111\n1121011211121110\n1121111212211100\n1112112111211000\n0111221000121000\n0011210333011000\n0001210333012110\n0001121000122221\n0001222111221121\n0011211222111111\n0112111122111110\n1121111111210000\n1111110011110000\n0111000001100000\n\n0000033300000000\n0003333300033300\n0000330000003333\n0000011100000111\n0000101100001000\n0000110000001102\n0010100200101023\n3030302330303022\n1010102200001002\n0010100200001033\n0000110000001311\n0000003300003100\n0000031100011111\n0000310000111111\n0001111100001111\n0000111100000000\n\n0000000000000000\n0000000000000000\n0000003300000000\n0000031100000011\n0000300200000102\n0001000200001013\n0010101300101133\n3030311130301300\n1010133310103111\n0010311100131111\n0003110000311111\n0031111100111111\n0001111100011111\n0000111100001111\n0000011100000110\n0000000000000011\n\n0000001300000011\n0000013300011011\n0000030000111011\n0000131101112202\n0000311101122202\n0001111101122200\n0013111100012000\n1031111101100003\n1011111111122003\n0011111111222000\n0001111111220002\n0000111111200022\n0000111101100222\n0000010000001122\n0000011100001111\n0000001100000111\n\n0000000000000000\n0011100100000000\n0111110200000000\n0122110000000000\n0211100000000000\n0120000000000000\n0000200000000000\n0000000300000000\n0110000300000000\n1120200000000000\n1120000000000000\n1111000000000000\n0110020000000000\n0000212000000000\n0000211200000000\n0000011100000000\n\n[CHR4] CH16\n0000000000000000\n0000000000222000\n0000000002202200\n0000000022000220\n0000000022000220\n0000000022222220\n0000000022000220\n0000000022000220\n0000000000000000\n0022222022000220\n0220000022202220\n2200000022222220\n2200222022222220\n2200022022020220\n0220022022000220\n0022222022000220\n\n0000000000000000\n2222222022000220\n2200000022000220\n2200000022000220\n2222220002000200\n2200000002202200\n2200000000222000\n2222222000020000\n0000000000000000\n0222220022222200\n2200022022000220\n2200022022000220\n2200022022000220\n2200022022222000\n2200022022022200\n0222220022002220\n\n0000000000000000\n2200000002222200\n2200000022000220\n2200000022000000\n2200000002222200\n2200000000000220\n2200000022000220\n2222222002222200\n0000000000000000\n0220022000222200\n0220022002200220\n0020020022000000\n0022220022000000\n0002200022000000\n0002200002200220\n0002200000222200\n\n0000000000000000\n0222222022000220\n0002200022002200\n0002200022022000\n0002200022220000\n0002200022222000\n0002200022022200\n0002200022002220\n0000000000000000\n2222200022000220\n2200220022200220\n2200022022220220\n2200022022222220\n2200022022022220\n2200220022002220\n2222200022000220\n\n0000000033333333\n2200022011111111\n2200022011111111\n2200022000033111\n2222222000333011\n2200022033331001\n2200022011311110\n2200022011111111\n0000000001111111\n0022220000011111\n0002200000003311\n0002200000001133\n0002200000000111\n0002200000000011\n0002200000000011\n0022220000000001\n\n3333111100000003\n3331111100000331\n1113331100033110\n1111113333311110\n1111111131111110\n1111111111111100\n1211111133311100\n2211111111133100\n2100011111111000\n1111100111111000\n1111111111111000\n1111111011111100\n3111100000111100\n1331000011001100\n1100000011111100\n1100000011110000\n\n0000000000000000\n0000000000000000\n0110000000000000\n1321100000033300\n1122110000011133\n0011111000000111\n0000001103300201\n0000000001132200\n0000000000011333\n0000000000001111\n0000000000000111\n0000000000000001\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n2200022000022000\n2200022000022000\n2200022000020000\n2200022000000000\n2200022000000000\n2200022000000000\n0222220000000000\n0000000000000000\n2200022022000220\n2200022002202220\n2202022000222200\n2222222000222000\n2222222002222200\n0220220022200220\n0200020022000020\n\n0000000010000001\n0000000000000000\n0000000000000000\n0002000200000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000010000001\n0000000033221221\n3000000033111112\n0000000011111222\n0000000012211121\n0000000023112111\n3000000023311212\n0000000023112221\n0000000022333221\n\n0000000000000000\n0000000000000013\n0033000000000311\n1001333000031110\n0300211333311110\n0012001111331110\n0001103311113100\n0000113001211100\n0000011112001110\n0000001111110010\n0000000311111110\n0000000111111110\n0000000113111000\n0000000111100000\n0000000110000000\n0000000000000000\n\n2100000000000000\n1210000000000000\n0110000000000000\n0001000000000000\n0000000001300000\n0000000000133000\n0000000030201333\n0000000001303113\n0000000000131112\n0000000000011121\n0000000000003111\n0000000000001131\n0000000000001110\n0000000000001100\n0000000000000000\n0000000000000000\n\n0000000000221121\n0000000000111121\n0000000002111311\n0003000011112311\n0031000001332112\n3111000011332133\n1110000001121133\n3100000000221121\n1300000002111121\n1100000020000311\n1100000000001212\n1000000000012221\n0000000000112101\n0000000001000020\n0000000000000010\n0000000000000100\n\n0000000000000000\n0222220002222200\n2200022022000220\n2200022000002220\n2200022000222200\n2200022002222000\n2200022022200000\n0222220022222220\n0000000000000000\n0002200002222220\n0022200000002200\n0002200000022000\n0002200000222200\n0002200000000220\n0002200022000220\n0222222002222200\n\n0000000000000000\n0002220000222200\n0020220002200000\n0200220022000000\n2000220022222200\n2222222022000220\n0000220022000220\n0000220002222200\n0000000000000000\n2222222022222220\n2200000022000220\n2222220000002200\n0000022000022000\n0000022000220000\n2200022000220000\n0222220000220000\n\n0000000033333333\n0222200033333333\n2200020033333333\n2220020033333333\n0222220033333333\n2002222033333333\n2000022033333333\n0222220033333333\n0000000000000000\n0222220000000000\n2200022000100000\n2200022000000000\n0222222000000000\n0000022000000000\n0000220000000000\n0222200000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000001000000\n0000100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000001000010000\n0000000000000000\n\n0000000011111100\n0000000011111100\n0000000011111100\n0000000311111110\n0000003111111110\n0000031100011110\n0000311111100011\n0003111111111111\n0031111011111110\n0311111011111000\n3111111011100000\n1111110030000000\n1111110000000000\n3311110000000000\n1133300000000000\n1111100000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0001111000000000\n0122211110000000\n1233222111000000\n0122322211100000\n0112222221111000\n0011111111111110\n0000111110011111\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000033333333\n0000000011111111\n0000000011111111\n0000000000111111\n3333333300033331\n0111111100333331\n0000111133333310\n0000000211113311\n3330002211111111\n0113333311111111\n0011111101111111\n0000111100001111\n0000001100000013\n0000000000000000\n0000000000000000\n\n0000000011111111\n0000000031111111\n0000000013333311\n0000003311111333\n0003333101111111\n3333313301111111\n1111111100111110\n1111111100111110\n1111111100111100\n1111111100011100\n1111211100011000\n0012211100011000\n1102200100000000\n1112111000000000\n1111111100000000\n1111111100000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000011011100000\n0001112211111000\n0012122122111111\n1011221122211111\n0000000000000000\n0000000000000011\n0000000000000111\n0010111100001112\n1112211100011111\n1122221100112112\n2233321100122213\n3331112201112313\n\n3000000000000000\n1333333300000000\n1111133100003310\n0331111300331110\n3331111133111100\n3310002111111100\n1111122011111000\n1111111133111000\n0311111111330000\n0013311111111000\n0001133311111000\n0001111100111000\n0000111111101100\n0000111011111000\n0000010011100000\n0000000000000000\n\n0000000103211111\n0000000113113113\n0000011123123132\n0000012111222122\n0000012131322122\n0000021233132132\n0000121233112213\n0001232311313313\n0011111021123331\n1022313122113333\n1013321222113233\n2111221122212223\n2110121313013222\n2311100323013333\n3113310021011133\n3123111121323111\n\n1323312211111103\n1133312202212001\n1123331213312010\n1323331212310011\n1333311211320213\n2222112221300113\n1332222221201111\n1333333321201111\n2233332200000000\n2233331000000000\n2311000220000000\n2331133221000000\n2331233222100000\n2332333232100000\n3312333332110000\n1122323233210000\n\n3112222300000000\n1122333300000000\n1232223300000000\n1122333100000000\n1323333100000000\n3233333100000000\n2333331100000030\n3332311200000010\n0022220000000210\n0200002020000132\n2002200211000022\n2020000201102011\n2020000200111012\n2002200200111211\n0200002010011131\n0022220001321122\n\n0000000000000000\n0000000022222200\n0000000022000220\n0000000022000220\n0333333322000220\n0001111122222200\n0000011122000000\n3300000222000000\n0133302211211113\n0011132301122133\n0000111101032211\n0000001101232222\n0000000001121121\n0000000021111000\n0000000021131313\n0000000021123311\n\n0012211333313313\n0011111122221312\n0001111233331312\n0011123312222111\n0012123111211133\n0012123132111322\n0001112132113222\n0001111111332332\n3112233323111111\n1111122232311333\n1122211323113233\n1233322121132333\n2322233333122323\n2322112322322233\n2323321122223122\n2233333111221111\n\n1111111111011222\n3333333311022232\n3222222331023323\n3233333331132332\n2232111131123112\n3211133331133321\n1113222231233332\n1322311121233333\n1123223213211000\n2123233111211000\n3133331121211100\n3133113122111100\n1331133122122100\n1111331322121100\n2233311312311100\n3331113312231100\n\n2111221132223212\n1122111223332212\n0012112222121111\n0000111011221112\n0000010011211122\n0000000123111221\n0000000112111112\n0000000012212111\n0112203322233222\n0211001231132211\n0200021122221111\n0002113211111121\n1111011111113202\n1321011111131220\n1320002111121211\n0120000111211111\n\n1111222111112111\n1222110012112111\n1112111001121110\n1111111000121110\n2112111000111100\n0211110000001000\n1200000000000000\n1111110000000000\n1111211111100000\n1111121111100000\n0121121021010000\n0111211110112100\n0121111110111110\n0032111011121110\n0013210011332120\n0012110011131111\n\n0001111123222111\n0000112122331222\n0000012123312232\n0000011221112003\n0000000122312200\n0000000011221110\n0000000011232320\n0000000021122321\n1222221111111331\n0111110033300323\n0232100222001222\n0221013322012232\n0110123320012330\n0001112210133300\n0001112200111102\n0000011201111002\n\n1332223123133333\n1132222233123233\n3113222213312333\n2331222212131333\n2331132221131232\n2223123121121233\n2222111121122332\n2332231211111321\n1111333221231000\n3113111321231000\n2313222121231000\n2213332221221000\n1221133221211000\n1222333212110000\n1221112221100000\n2222221211000000\n\n0000000000000000\n0222222222222222\n0021111111111111\n0002122222222222\n0000212200000000\n0000021233333333\n0000002133333333\n0000000233333333\n0000000000000000\n2222222222222222\n1111111111111111\n2222222222222222\n0000000000000000\n2033333333333302\n2203333333333022\n1220333333330221\n\n0000000033333333\n2222222033333333\n1111120033333333\n2221200033333333\n2212000000000000\n2120000022222222\n1200000011111111\n2000000022222222\n2122033333333333\n0212203333333333\n0021220333333333\n0002122033333333\n0000212200000033\n0000021222222223\n0000002111111111\n0000000222222223\n\n3333333300000000\n3333333311111111\n3333333300000000\n3333333300000000\n3333333300000000\n3333333300000000\n3333333311111111\n3333333322222222\n0000000000000000\n3021111111111111\n3302100000000001\n3330210000000001\n3333021000000001\n3333302100000001\n3333330211111111\n3333333022222222\n\n0000000000033330\n0111111111233302\n0100000001233021\n0100000001230210\n0100000001202100\n0100000001221000\n0111111101210000\n0222220101210000\n0000000000000000\n1111111111111111\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n1111000001111100\n2221000001200100\n\n0000000000000000\n1111211111111120\n0001210000000120\n0001210000000120\n0001210000000120\n0001210000000120\n0001211100000120\n0001222200000120\n0000000033300000\n1111111133211120\n0000000032100120\n0000000021000120\n0000000010000120\n0000000011111120\n1111111122221120\n2222222130210120\n\n3333333300000000\n3333333321111111\n3333333321000000\n3333000021000000\n3333222021000000\n3332112021000000\n3321012021111111\n3210012022222101\n0000000000000000\n2111111111111203\n2100000100012033\n2100000100120333\n2100000101203333\n2100000112033333\n2100000120333333\n2100000103333333\n\n3333333333302212\n3333333333022120\n3333333330221200\n3333333302212000\n3300000022120000\n3222222221200000\n1111111112000000\n3222222220000000\n3333333333021200\n3333333333021200\n3333333330212000\n3333333330212000\n0000000002120000\n2222222221200000\n1111111112000000\n2222222220000000\n\n0000000010012000\n3333333300012033\n3333333300012111\n3333333300012100\n3333333300012100\n3333333300012100\n3333333300012111\n3333333300012222\n0000000000000000\n3333333133333333\n3333331011111111\n3333310000000001\n3333010000000001\n3333010000000001\n3333010011000001\n3333010021000001\n\n0000100101210000\n3301000101210000\n3010000101210000\n0100000012210000\n0100000020210000\n0100000000210000\n0100000020210000\n0100000012210000\n2001000001203100\n2031000001222100\n1111000001111100\n0000000000000000\n0000000100000000\n0000001200000000\n0000000100000000\n0000000000000000\n\n0001233000000120\n0001230100000120\n0001201000000122\n0001210000000121\n0001210000000121\n0001210000000121\n0001210000000121\n0001210000000121\n0000002102100120\n1111202121000122\n0001202110000121\n0001202100000121\n0001202100000121\n0001202100000121\n0001202100000121\n0001202100000121\n\n2100012020001001\n1000012020010001\n0000012020100001\n0000012021000000\n0000012021000000\n0000012021000000\n0000012021000000\n0000012021000000\n2100000120000000\n2100000122222222\n2100000111111111\n2100000100000000\n2100000100000000\n2100000100000000\n2100000100000000\n2100000100000000\n\n0000000000012333\n2220333300012222\n1120333300011111\n0120333300000000\n0120333300000000\n0120333300000000\n0120333311111111\n0120333300000000\n3333010021000001\n3333010021000001\n3333010011000001\n3333010000000001\n3333010000000012\n3333010000000122\n3333011111111220\n3333000000022203\n\n0100000101210000\n0100000101210000\n0100000101210000\n0100000101210000\n0100000112210000\n0100000122010000\n0111111120311111\n0000000003300000\n1111000001111100\n2001000001000100\n2031000001033100\n2031000001033100\n2031000001033100\n2031000101033100\n2031111211033111\n0030002200033000\n\n0001210000000121\n0001210000000121\n0001210000000121\n0001210000000121\n0012210000001221\n0122010000012201\n1220311111122031\n2203300000220330\n0001202100000120\n0001222100000120\n0001111100000111\n0000000000000000\n0000000000000000\n0000000000000000\n1111111111111111\n0000000000000000\n\n2111111101203333\n2000000001203333\n2111111101203333\n2100000001203333\n2100000012203333\n0100000022033333\n3111111120333333\n3000000003333333\n1111000000212033\n0021000000212033\n1111000000021203\n0000000000021203\n0000000000002120\n0000000100000212\n1111111200000021\n0000002200000002\n\n3333333300000000\n3333333322222220\n3333333300002220\n3333333300022200\n0000000000222000\n2222222202220000\n1111111122200000\n2222222222222220\n1111112100000000\n1111223100000220\n2112333100002220\n1123131100002200\n1121111000022000\n2111112200000000\n2221123202200000\n3321133102200000\n\n0000000022222222\n0000000022111122\n0000000022111122\n0000000000000000\n0000000022222222\n0111003222111122\n0111002222111122\n0111011100000000\n0000000000000000\n0000000000000000\n0000000000000000\n0222200000000000\n2222000022222222\n2220000022111122\n2200000022111122\n2000000000000000\n\n0000000000000000\n2211112222222200\n2211112222000220\n2222222222000220\n0000000022222200\n2211112222000220\n2211112222000220\n2222222222222200\n0000000001301011\n2211112201302021\n2211112201302000\n2222222201303112\n0000000001300000\n0000000001331133\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000130000\n0031000000323311\n0303100000313110\n0121113101111000\n0311111001000200\n3112110000000000\n1111120000000000\n0000002000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000110001001\n0011000011011111\n0000111111012220\n0000010012220020\n0000011001203301\n0001010001002120\n0011111122222200\n0000010100033000\n0002000020000211\n0000001221101111\n0000101111111122\n0001002100110001\n0010200101100000\n0000001001000000\n0000001002000000\n0000000000000000\n\n3222211132220032\n3111221022321032\n0111221010331132\n0122221110331132\n3211321110331132\n3111331110331132\n3112330111321032\n3221333001220032\n3303330010122300\n3333223311211131\n3330123112032103\n3300123113031203\n2300123113032103\n2200123113031202\n2211123010301131\n2211133010032201\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000030\n0000000000000010\n0000000000000010\n0000000000000010\n0000000000000010\n0000000000002010\n0000000000001030\n0000000000001030\n0000000000003030\n0000000000001130\n\n0001003031133221\n0001100023323322\n0001102023323322\n0001101011112233\n0201201021332233\n0101201021332223\n0221201011222232\n0122311032222211\n0122311011233111\n1111111021133111\n1122211111212212\n1111112202122211\n2133131101111102\n1233221101101200\n2122223202001000\n3323312200002000\n\n1111000000011200\n2121100000011200\n2121210000011200\n2112110000011200\n2121221000011200\n1111111000011200\n0000000000000000\n0000000000000000\n0122321011111100\n0122321022222110\n0122321033333310\n0122321022222210\n0122321022222110\n0122321011111100\n0000000000000000\n0000000000000000\n\n0000000000000000\n1110011101111111\n0010010001331133\n3010010301300000\n3010010301303112\n2010010201302000\n0010010001302021\n1110011101301011\n0110201100011200\n1130102100011200\n3330302100011200\n0000102100011200\n2112202100011200\n0000002100011200\n1222222100011200\n1111111100011200\n\n0011111000111111\n0123332101122222\n2133333101333333\n1133333101222222\n1133333101122222\n0123332100111111\n0011111000000000\n0001120000000000\n0000000000000000\n0000000000111100\n2222222201123110\n1111111101223210\n1111111101223210\n0000000001223210\n0000000001223210\n0000000001223210\n\n0111111100001111\n0122121200011212\n0111211200121212\n0012121200112112\n0001121201221212\n0000011101111111\n0000000001222210\n0000000001222210\n1111000001223210\n2121100001223210\n2121210001223210\n2112110001223210\n2121221001123110\n1111111000111100\n0122221000000000\n0122221000000000\n\n1111111011111111\n2121221022222222\n2112111033333333\n2121210022222222\n2121100022222222\n1110000011111111\n0000000000000000\n0000000000000000\n0122321011103011\n0122321022100012\n0122321033103013\n0122321022103012\n0122321022100012\n0122321011103011\n0122321000000000\n0122321000000000\n\n1101031012000310\n1202031012020310\n0002031012010310\n2113031012010310\n0000031012020310\n3311331012020310\n1111111011020310\n0000000010000310\n1102031011111111\n1203031012222221\n1202031012000000\n1200031012022112\n1202011012010000\n1201011012030333\n1201011012010311\n1202031011020110\n\n1111111111100111\n0122222200100100\n0000000020100102\n0222112030100103\n0000000030100103\n3333333300100100\n1111111111100111\n0000000000000000\n1111111111111111\n2222222112222221\n0000000000000021\n2112023221122021\n0000000000001021\n3113333333303021\n1111111111301021\n0000000001102011\n\n0130002101301011\n0130202101302021\n0130102101302000\n0130102101303112\n0130202101300000\n0130202101331133\n0130201101111111\n0130000100000000\n0130201100000000\n0130302111111110\n0130202133113310\n0130002100000310\n0110202121130310\n0110102100020310\n0110102112020310\n0130202111010310\n\n1102011000000000\n1201031111111111\n1203033331133333\n1201000000000000\n1202211221120232\n1200000000000000\n1222222122222221\n1111111111111111\n0000000011111111\n1111111112222221\n3333333300000021\n0000000021122021\n0222112000001021\n0000000033303021\n0122222200000000\n1111111100000000\n\n0000000001110002\n0000000000111123\n0000000000011230\n0000000000003220\n0000000000003011\n0000012100003011\n0112223200000221\n0000012100000230\n0000000000000023\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0111000000000000\n0111122220000000\n1111111122220000\n1111111111133333\n1111111111111110\n0000220000220000\n1111111111111100\n1111111110000000\n0111000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0013110000000000\n0001331100000000\n0000133311000000\n0000013333110000\n0000001111111022\n0000303333333102\n0000303333333333\n0000301111111111\n0000020333333333\n0000023033333111\n0000002301111000\n0000000201000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n2000000000033111\n2221000000003330\n3333333300000333\n1113310000000033\n3311000000000011\n0000000000003013\n0000000000003013\n0000000000003011\n0000000000000203\n0000000000000303\n0000000000000303\n0000000000000201\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n1100000000000000\n1111110000000000\n3011111111100000\n3330222223333300\n1111122222200000\n3333302222223333\n3333333333333111\n1111111111300000\n3333333310000000\n3333111000000000\n3110000000000000\n1000000000000000\n\n0000000000000000\n0000000000000000\n0000001111000000\n0000113110000000\n0001331101111000\n0003311011331100\n0013111001133110\n0013310220113110\n0011310220111310\n0001111001013110\n0001110113101100\n0000001133101000\n0001113331100000\n0000111111000000\n0000001100000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000111000000\n0001011133310000\n0011011331331000\n0011011111131000\n0113101001113100\n0113110220011100\n0013310220100000\n0011331001110000\n0001110111310000\n0000001113310000\n0000113133110000\n0000011311100000\n0000001111000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000303000000\n0000223303330000\n0000233303333000\n3221022202222203\n3221011101111101\n0000111101111100\n0000221101110000\n0000000101000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000011101110000\n0000133301111000\n0000222220200000\n1111111110330300\n0022222011110203\n0022003311111101\n1133333311332200\n0000112212221100\n0000111101111000\n0000011101110000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000001100000000\n0000013301110000\n0000133301111000\n0001222202111100\n2222333330320000\n0012201110110300\n0023222000110203\n0022222000110101\n0012201110110100\n2222333310333200\n0001122202222100\n0000111101111000\n0000011101110000\n0000001100000000\n0000000000000000\n\n0000001300000000\n0000013301110000\n0000133301111000\n0001322201111100\n2222222202220000\n1111333300300000\n0032001130110300\n0333222010110303\n0333222000110201\n0032001110110100\n1111222210100000\n2222111101110000\n0001222202222200\n0000111101111000\n0000011101110000\n0000001100000000\n\n0000000000000000\n0000300330010000\n0000302222010000\n0001322222211100\n0011310130113110\n0111301132113320\n0111311122113320\n0111310000113320\n1001301132013102\n1100001132000023\n1100000000000023\n1000001132000002\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001012332000000\n0000113333033000\n0022211133022300\n0232001111000100\n0220112111000000\n3020132200000000\n0300111022000000\n0133110132020000\n0111330110230000\n0011113010100000\n0011111000100000\n0001110000000000\n0000000000000000\n0000111000000000\n0000011100000000\n0000000000000000\n\n0000000000000000\n0033111111111111\n0000001113333000\n3332301130000300\n1112201300332030\n0001111303222203\n0000011303222223\n0000001300222223\n0000000130000022\n0000000001111122\n0111111111000022\n0001111110000222\n0000011110003220\n0000000110032220\n0000000000322220\n0000000003222222\n\n0000000000000000\n0033111111111111\n0000001113333000\n3332301130000310\n1112201300322031\n0001111303222203\n0000011303222203\n0000001300322003\n0000000130220031\n0000000011122311\n0000000000022111\n0000000000220010\n0000000032200100\n0000003320001100\n0000332222111110\n0033222222211111\n\n3300000000000000\n1330000000000000\n0133000310000000\n0013300131000000\n0001211111100000\n0001223333110000\n0001030000311000\n0001300022031100\n0001300222201110\n0001300222201111\n0000130222222103\n0000013000022000\n0000011222221000\n0001132222110000\n0113322221100000\n1332222222222200\n\n0000001100000011\n0000011300000113\n0000123300001233\n0001223300012233\n0000000000000000\n0130133000101111\n1230130200103331\n1230102300003331\n1230102200003331\n0130130200103331\n0000133000101111\n0000001100000000\n0220002300220023\n0221002300220023\n0221002300220023\n0220002300220023\n\n1100000000000011\n3110000000000113\n3321000000001233\n3322100000012233\n0000000000000000\n0331010000010133\n0330200002010133\n0002230032200133\n0002230032200133\n0330200002010133\n0331010000010111\n1100000000000000\n3200220000022023\n3200220000022023\n3200220000022023\n3200220000022023\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000001\n0000000000001112\n0000000111112233\n0001111222333333\n0000000111112233\n0000000000001112\n0000000000000001\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000011\n0000000000011122\n0000000000112223\n0000000011122333\n0000011112223333\n0011113322233333\n0000011112223333\n0000000011122333\n0000000000112223\n0000000000011122\n0000000000000011\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000011111\n0000000011111222\n0000001111122233\n0000011112223333\n0000111122233333\n0001111222333333\n0001112223333333\n0011112223333333\n0001112223333333\n0001111222333333\n0000111122233333\n0000011112223333\n0000001111122233\n0000000011111222\n0000000000011111\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000010000000\n0000000010000000\n0000000121000000\n0000001232100000\n0111122333221111\n0000001232100000\n0000000121000000\n0000000010000000\n0000000010000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000001100000000\n0001111100000000\n0111122200000111\n1112222200011122\n1122223300111223\n1122223300111223\n1112222200011122\n0111122200000111\n0001111100000000\n0000001100000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n3000000030000000\n0330000003300000\n0333033303330333\n0033300000333011\n0003001100030122\n0030011200301222\n3030012230301222\n3030112230301222\n0030112200301222\n0003011100030122\n0033301100333011\n0333033303330333\n0330000003300000\n3000000030000000\n0000000000000000\n\n1011111000000000\n3033333303330000\n1011111100330030\n1011111000330030\n0000000000330030\n0000000000330030\n0000000003333033\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0003100000000000\n0010000000000000\n0101310003033330\n0001130003030030\n0000131003030030\n0000113003033330\n0000013133030000\n0000001300000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0001100001300130\n0012310013331333\n0122331001300130\n0133221000000000\n0013210000000000\n0001100000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n2222222200000000\n2222222200001222\n0000000000011333\n0000000000013333\n0000000001111111\n0000000000021111\n0000000000220220\n0000000003223320\n0000000003221110\n0000000000220110\n0000000000021011\n0000000003333333\n0000000000011111\n0000000000001111\n0000000000000111\n0000000000000000\n\n2002000000000033\n0220000000000133\n1000000000000110\n3000000000000000\n1000000000330000\n0000000001330000\n2202000001100000\n3303000000000000\n1101000000000000\n1101000000000000\n0000000000000000\n3000000000000000\n1000000000000000\n0000000000000000\n0110000000000000\n1111000000000000\n\n2000000000030000\n0000100110000000\n0000000000000030\n0000030300000000\n0031010100230000\n2020000101010010\n0002101012100000\n0000023331000000\n2020101332000000\n0012010331200000\n0000201212010000\n0023010130003200\n0001030000301000\n0130003200300310\n0000000000000000\n0002000003000000\n\n0000000000000000\n0000020000000000\n0000010020000000\n0000000002013000\n0003200033121300\n0002100333210100\n0000000233210000\n0000000122110000\n0000331011110320\n0003332100200210\n0010332101220000\n0001221101120000\n0030111000100000\n0000000010000000\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0020000000000000\n0000000000001200\n0030202000200010\n2001320001003000\n0000100000300030\n0210003000100000\n1320200000000000\n0100300000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n\n0000000000000003\n0000000000000003\n0000000300300301\n0000000200020201\n0000320200000030\n0000220100300020\n0000003100023011\n0000000100000231\n0032211132110011\n0000003100003213\n0000220100322100\n0000320200001130\n0000000200020101\n0000000300300201\n0000000000000303\n0000000000000003\n\n0000000030000000\n0100000001000000\n0010000000000000\n0001000000000000\n0000200200030013\n0000020000001022\n0000003022000012\n0000030313000111\n0000200000130111\n0000003000133122\n0000020000122222\n0000200200012233\n0001000000012233\n0010000000111222\n0100000000111111\n0000000000112222\n\n0001222102000000\n0022333100210000\n0123333100120000\n0123332300000000\n0122232300001200\n0112221230001320\n0111113223001121\n0011113323100013\n0000012211110133\n0000011121121133\n0000001122232233\n0012100132121223\n0023200032211122\n0012100022111112\n0000000011222211\n0000000012233321\n\n1223332302200000\n1233333313320000\n1233333313320000\n1122333201100000\n3122222100000000\n2311111200000000\n2233323222200011\n2123333233310123\n2122333233320223\n1222323133322231\n0123332233212331\n0123332222113112\n0122322111111112\n0112221113331112\n0011111033332111\n0001110033332111\n\n1122222200000022\n1233323300000011\n3333332101110000\n2333332101220000\n2333322301210000\n1222223300000000\n1111113300000000\n2111112300000221\n1111111200001133\n2233310100001112\n1233110022000111\n1111100023300000\n0111000023330000\n0000000022320000\n0000001122210000\n0000001211100000\n\n2102200002200000\n2233320313320000\n1133100112220000\n1110011001200000\n3200111000000000\n3320232100000033\n3310233100000012\n3210122000000112\n2110011000010111\n1100000000221122\n0000000000123222\n0001000000112333\n0011200000112233\n0002000000011223\n2000000000011232\n0000000000011222\n\n0001122100000000\n0001222100220000\n0001321202332000\n0000111101222000\n0000011100120000\n0022000130000000\n0232100132000220\n0222100122112332\n0011000222112333\n0000000211102233\n0000000121101222\n0000000022101122\n0000000022000111\n0000000021112222\n0000000021223322\n0000000011223333\n\n2223333300000000\n1222333300000000\n1112222300000000\n2221112200100000\n2222223301200000\n3332233302320001\n1332233112220012\n2232221111211122\n3321111321111331\n3321011121212321\n1210001121122221\n1110000011222211\n0000000022222222\n0000000023323222\n0000000033333322\n0000000033333322\n\n3333322200000000\n3332222200000000\n3322211200000020\n2222221100000233\n3332222211000020\n3332332131000000\n3312221110000000\n1111221010000000\n3311110000000000\n3300000020000000\n1000000310002000\n0000002212023200\n0000001211002000\n0000001121100000\n0000000121100000\n0000000011100000\n\n1100000000000000\n2100000000000000\n1100000000000000\n1000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000020000\n0000000000132022\n3300000000010133\n3330000000000133\n2320000000000112\n2220000000000111\n1100000000220011\n0000000002231000\n\n0122200300000000\n0011001300000000\n0000011200000000\n0000011200000000\n0000011100000000\n0000011102300000\n0000001112330000\n0000000212221110\n0000001101102221\n0000012220012321\n0000012222013321\n0000012233112221\n0000011222121112\n0000001111122213\n0000000011123322\n0000000012233321\n\n2223112200000000\n2333133200000000\n2333333300000000\n2333333200000000\n2222122100000000\n1111111100000000\n1123311202300000\n2233333202200000\n3323322100000000\n3332211000000023\n3321100003200022\n2221020023120000\n2210132021030000\n1100020031000000\n0000000032110000\n0000000033211000\n\n3300233000000011\n3100020000000122\n2100000000000132\n1100230030112132\n1001233001122332\n0001222001332322\n0000110001233211\n0000000001222122\n0000000001123222\n0000000011233332\n0000000012233331\n0000000012233331\n0000000012223321\n0000000011222220\n0000000001112210\n0000000000111100\n\n1000000002200220\n1100000020022002\n2100000020003002\n2100000002023320\n2000000002022020\n1110000020000002\n2221000020022002\n3331003002200220\n3322000002200220\n3221000020022002\n2211033020000002\n1110133202022020\n1100122202023320\n0000012020003002\n0000000020022002\n3000000002200220\n\n0002200033333333\n0220022033300333\n0203002033300333\n2033200203300330\n2002200202333320\n0200002000022000\n0220022000020000\n0002200000020000\n0002200000020000\n0220022000020000\n0200002000022000\n2002200200002000\n2033200200002000\n0203002000000200\n0220022000000020\n0002200000000002\n\n0001111100030000\n0031111100010000\n0311100000010020\n2111003000010010\n3110030302010010\n1110000001010010\n0000030303310010\n1310000003310010\n0012113103310010\n0011111101111030\n0010111101311333\n0010313001111111\n0000203011113111\n0000003011213131\n0000003031311111\n0000003011311311\n\n0220022000022000\n2002200202200220\n2000000202000020\n0202202020022002\n0233202020023302\n2003000202003020\n2002200202200220\n0220022000022000\n0220022000022000\n2002200202200220\n2003000202003020\n0233202020023302\n0202202020022002\n2000000202000020\n2002200202200220\n0220022000022000\n\n0000000000000000\n0000000000000000\n0000000100000001\n0000010100000101\n0000110200001202\n0001120000012202\n0000000000000002\n0011200000112223\n0011200000112223\n0000000000000002\n0001120000012202\n0000110200001202\n0000010100000101\n0000000100000001\n0000000000000000\n0000000000000000\n\n0000000000000100\n0000001000110101\n0001102001120200\n0011202101220322\n0012302000000300\n0000002111233301\n0122222300020013\n0001013301020133\n0001013301020133\n0122222300020013\n0000002111233301\n0012302000000300\n0011202101230322\n0001102001120200\n0000001000110101\n0000000000000100\n\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000000000000000\n0000003332100000\n0333303321032000\n0222202210322100\n0000001103221100\n0000000032211100\n0000333322111100\n0001111111111000\n0000002222200000\n0033322111111100\n0333221111111110\n0302200110011010\n\n0000000000000000\n0000000001111313\n0000000000000000\n0000000000011111\n0000000010011312\n0000222210011312\n0000111110011312\n0000000010011312\n0000222210011312\n0000222210011312\n0000222200000000\n0020222200012121\n0010333300012121\n0200222200000000\n0120333333333333\n0020333331131311\n\n0000000000000000\n1133333300000000\n0000000000330000\n1111133300220000\n0022203300003300\n0022203300002203\n0022203300000023\n0022203300000022\n0022203300000011\n0022203300000000\n0000000000003333\n1222333300011111\n1222333300000022\n0000000000333221\n3333333303332211\n3331133303022001\n\n0000000020000000\n0000023020000000\n0000023002000000\n0000002300200000\n0000002300222000\n0000000000020220\n0000003300020020\n0000002200020022\n0000001100002002\n0000000000002002\n0000333300002000\n0001111100000200\n0000002200000220\n0033322100000020\n0333221100000022\n0302200100000000\n\n3111111200000000\n1113311300000000\n0000000000000000\n3303303300000000\n3033330300000000\n0000000000000000\n3033330300000000\n0000000000000000\n1111131100000000\n3113111100000000\n0113112100000000\n0103110300000000\n0103120300000000\n0103100000001100\n0203100000112230\n0000200000001100\n\n0000000000000000\n0000000000000000\n0000110000001100\n0001131000011110\n0001310000033100\n0000101300000111\n0022010300022103\n0022010300022103\n0022010300022103\n0022010300022103\n0000101300000111\n0001310000033100\n0001131000011110\n0000110000001100\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0011000000001310\n0111100000013310\n0011100000013310\n1101000000010011\n3010200000002201\n3010200000002201\n3010200000002201\n3010200000002201\n1101000000010011\n0011100000013310\n0111100000013310\n0011000000001310\n0000000000000000\n0000000000000000\n\n0000000000000000\n0000000000000000\n0110000000000001\n1111000000000013\n0011000000000013\n1101000000000110\n1010000000000102\n1010000000000102\n1010000000000102\n1010000000000102\n1101000000000110\n0011000000000013\n1111000000000013\n0110000000000001\n0000000000000000\n0000000000000000\n\n0000000000020000\n0000000020000000\n1000000022000000\n3100000002200000\n1100000000022000\n0110000000002000\n2010000020002000\n2030000022022000\n2030000002222000\n2010000000222000\n0110000000222200\n1100000000200222\n3100000000220002\n1000000000022002\n0000000000002202\n0000000000000222\n\n0000033300000000\n0003333300033300\n0000330000003333\n0000011100000111\n0000101100001000\n0000110000001102\n0010100200101023\n3030302330303022\n1010102200001002\n0010100200001033\n0000110000001311\n0000003300003100\n0000031100011111\n0000310000111111\n0001111100001111\n0000111100000000\n\n0000000000000000\n0000000000000000\n0000003300000000\n0000031100000011\n0000300200000102\n0001000200001013\n0010101300101133\n3030311130301300\n1010133310103111\n0010311100131111\n0003110000311111\n0031111100111111\n0001111100011111\n0000111100001111\n0000011100000110\n0000000000000011\n\n0000001333333333\n0000013333300333\n0000030033300333\n0000131103300330\n0000311102333320\n0001111100022000\n0013111100020000\n1031111100020000\n1011111100220000\n0011111100220000\n0001111100220000\n0000111102020000\n0000111122020000\n0000010020020000\n0000011120002000\n0000001122002000\n\n0200200000000000\n0220200000000000\n0020200000000000\n0022200000000000\n0002200000000000\n0002200000000000\n0022200000000000\n0020220000000000\n0020020000000000\n0020020000000000\n0020020000000000\n0200022000000000\n0200002000000000\n0200002000000000\n0220002000000000\n0020020000000000\n";
n("グラディウス")(class {
	powerOn(e) {
		let t = new Map([...e.util.parseMemoryText(qe)]);
		r.splice(0, r.length, ...[...t.values()].map((t) => e.ppu.makeChrRom(t))), K.push(Fe, Le, ze, X, He, We, Ke, Pe), this.reset(e);
	}
	reset(e) {
		e.ppu.setMirrorMode("fourScreen"), e.ppu.setControllData({
			spriteSize: 16,
			bgEnabled: !1,
			spriteEnabled: !1,
			bgPatternTableIndex: 0,
			bgClippingDisabled: !1,
			spritePatternTableIndex: 1,
			spriteClippingDisabled: !1
		}), e.util.getSaveData("data").then((t) => {
			e.pushMode(new B(t?.hiScore));
		});
	}
});
//#endregion

//# sourceMappingURL=index.js.map