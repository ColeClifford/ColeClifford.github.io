const illustration = (() => {
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const svg = (body, box = "0 0 400 300") =>
    `<svg viewBox="${box}" fill="none" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
  const dot = (x, y, r, c = "currentColor", attrs = "") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none" ${attrs}/>`;
  const highlight = "var(--accent)",
    paper = "var(--page)",
    ink = "var(--ink)";

  function cinema(prefix) {
    const frame = "M24 19Q200 55 376 19V182Q200 216 24 182Z";
    const screen = "M29 25Q200 60 371 25V176Q200 210 29 176Z";
    const light = `stroke="${highlight}"`;
    const solid = `fill="${paper}"`;
    // A panoramic cinema screen. Keep the artwork clipped to the curved bezel.
    const sky = range(74, (i) => {
      const x = 32 + ((i * 137) % 336);
      const y = 32 + ((i * i * 13 + 7 * i) % 83);
      if (Math.hypot(x - 201, y - 104) < 51) return "";
      return dot(x, y, i % 6 ? 0.65 : 1.1, ink, 'opacity=".7"');
    });
    const ridge = "M25 112L52 83 62 90 92 61 102 76 109 73 142 110 150 107 178 137H25Z";
    const farShore = "M251 136L280 101 290 106 307 86 315 92 345 65 375 92V136Z";
    const peaks =
      path(ridge, solid) +
      path(farShore, solid) +
      path(
        "M62 90L75 86 92 61 86 84 96 78 100 88 109 73 M290 106L303 103 307 86 M315 92L331 89 345 65 341 85 349 81 369 107",
        'opacity=".8"',
      ) +
      range(14, (i) =>
        path(
          `M${92 + i * 1.2} ${75 + i * 2.65}l-24 30 M${345 + i * 1.5} ${76 + i * 2.6}l-21 28`,
          'opacity=".35" stroke-width=".7"',
        ),
      );
    // Silhouetted pines along the two banks.
    const bank = (flip) => {
      const trees = range(32, (i) => {
        const x = 28 + i * 3.6,
          y = 104 + i * 1.1;
        const h = (10 + ((i * 17) % 23)) * (1 - i / 36);
        return path(`M${x} ${y - h}l${-h * 0.19} ${h + 2}h${h * 0.38}Z`);
      });
      return `<g transform="${flip ? "translate(400 2) scale(-1 1)" : ""}" fill="${ink}" stroke="none">${trees}${path("M26 100L122 130 157 139 26 139Z")}</g>`;
    };
    const water =
      range(54, (i) => {
        const x = 30 + ((i * 73) % 328),
          y = 141 + ((i * i * 7 + 11 * i) % 50);
        return path(`M${x} ${y}h${4 + ((i * 13) % 25)}`, 'opacity=".42" stroke-width=".75"');
      }) +
      range(12, (i) => {
        const x = 163 + ((i * 29) % 38);
        return path(
          `M${x} ${139 + i * 4.3}h${27 + ((i * 17) % 25)}`,
          `${light} opacity=".66" stroke-width="1.6"`,
        );
      });
    const boat =
      path("M200 145V75 M200 76L216 80 200 84Z", `fill="${ink}" stroke-width="1.7"`) +
      path("M196 82Q181 114 161 137Q179 133 196 138Z", `${solid} stroke-width="1.6"`) +
      path(
        "M205 91Q222 104 234 137Q220 132 205 137Z",
        `fill="${ink}" stroke="${paper}" stroke-width="1.3"`,
      ) +
      path("M209 100Q218 110 226 128", `stroke="${paper}" opacity=".72"`) +
      path("M193 100Q185 118 172 131M196 114Q189 124 186 132", 'opacity=".52"') +
      path("M163 143Q201 147 239 141L228 152H174Z", `fill="${ink}" stroke-width="1.5"`) +
      path("M157 153H242 M175 157H212", 'stroke-width="1.2"');
    let scene =
      path(frame, 'stroke-width="1.5"') +
      `<clipPath id="${prefix}-screen">${path(screen)}</clipPath>
      <g clip-path="url(#${prefix}-screen)">
        ${sky}${dot(201, 104, 44, highlight)}
        ${peaks}${bank(false)}${bank(true)}
        ${path("M24 136H378V195H24Z", solid)}
        ${water}${boat}
      </g>${path(screen)}`;
    // Staggered rows recede toward the screen, with an aisle through the center.
    let signals = "M200 160V253";
    for (let row = 0; row < 3; row++) {
      const scale = 0.74 + row * 0.15;
      const count = 6 - row;
      scene += range(count * 2, (i) => {
        const seat = i % count;
        const side = i < count ? -1 : 1;
        const x = 200 + side * (20 + (seat + 0.5) * 34 * scale);
        const y = 212 + row * 22 - 0.00043 * (x - 200) ** 2;
        const active = row === 0 && seat === 3;
        if (active) signals += `M200 160C${200 + side * 14} 180 ${x} 166 ${x} ${y}`;
        const color = active ? highlight : ink;
        return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="${color}" fill="${paper}">
          ${path("M-14 18Q-14 9 -6 8L-4 6C-10 2 -8 -9 0 -9S10 2 4 6L6 8Q14 9 14 18Z", active ? `fill="${color}"` : "")}
          ${path("M-15 23V16Q-15 11 -10 11H10Q15 11 15 16V23Z")}
          ${path("M-12 14H12", 'opacity=".34"')}
        </g>`;
      });
    }
    scene += path(signals, `${light} stroke-width="2"`);
    scene += dot(200, 160, 3.7, highlight) + dot(200, 208, 3, highlight);
    scene += `<g transform="translate(200 257) scale(1.16)" stroke="${highlight}">
       ${path("M-16 19Q-16 10 -5 7C-13 -1 -8 -11 0 -11S13 -1 5 7Q16 10 16 19Z", `fill="${highlight}"`)}
       ${path("M-17 23V16Q-17 11 -12 11H12Q17 11 17 16V23Z", solid)}
    </g>`;
    return scene;
  }

  function illustration(name, prefix = "main") {
    let out = "";
    if (name === "maze") {
      const p = (x, y, h = 0) => [200 + (x - y) * 17, 40 + (x + y) * 9 - h].join(",");
      const line = (a, b) => path("M" + p(...a) + " L" + p(...b));
      const poly = (pts, fill, opacity = 1) =>
        path("M" + pts.map((a) => p(...a)).join("L") + "Z", `fill="${fill}" opacity="${opacity}"`);
      out += `<g opacity=".32">${range(15, (i) => range(15, (j) => dot(...p(i - 1, j - 1).split(","), 0.85)))}</g>`;
      out += `<g opacity=".2" stroke-width=".65">${range(11, (i) => line([1, i + 1], [11, i + 1]) + line([i + 1, 1], [i + 1, 11]))}</g>`;
      function wall(x, y, w, d, h) {
        let A = [x, y, h],
          B = [x + w, y, h],
          C = [x + w, y + d, h],
          D = [x, y + d, h];
        out +=
          poly([D, C, [x + w, y + d], [x, y + d]], paper) +
          poly([D, C, [x + w, y + d], [x, y + d]], ink, 0.12);
        out +=
          poly([C, B, [x + w, y], [x + w, y + d]], paper) +
          poly([C, B, [x + w, y], [x + w, y + d]], ink, 0.39);
        out += `<g opacity=".55" stroke-width=".8">${range(w * 6, (i) => line([x + i / 6, y + d, 0], [x + i / 6, y + d, h]))}${range(d * 6, (i) => line([x + w, y + i / 6, 0], [x + w, y + i / 6, h]))}</g>`;
        out += poly([A, B, C, D], paper);
      }
      wall(2, 2, 7, 1, 34);
      wall(2, 3, 1, 5, 34);
      const route = [
        [1, 9],
        [3, 9],
        [5, 9],
        [7, 9],
        [9, 9],
        [10, 8],
        [10, 6],
        [10, 4],
        [8, 4],
        [6, 4],
        [5, 4],
        [5, 5],
      ];
      out += path("M" + route.map((a) => p(...a)).join("L"), `stroke="${highlight}" stroke-width="3"`);
      out += route
        .map((a, i) =>
          dot(
            ...p(...a).split(","),
            i === 0 ? 6 : 3.7,
            highlight,
            `style="stroke:${paper};stroke-width:1.25"`,
          ),
        )
        .join("");
      const [tx, ty] = p(5, 5).split(",").map(Number);
      out += range(
        4,
        (i) =>
          `<ellipse cx="${tx}" cy="${ty}" rx="${10 + 7 * i}" ry="${5 + 3.5 * i}" stroke="${highlight}" opacity="${0.86 - 0.18 * i}"/>`,
      );
      out += path(
        `M${tx} ${ty}v-34l18 6 -18 6`,
        `fill="${highlight}" stroke="${highlight}" stroke-width="1.8"`,
      );
      wall(7, 6, 1, 2, 17);
      wall(3, 7, 4, 1, 17);
      wall(7, 10, 4, 1, 12);
    } else if (name === "spheres") {
      // Orthographic graticules, with the same three anchors in both frames.
      const anchors = [
        [-55, -13],
        [16, -60],
        [59, 22],
      ];
      out += range(2, (i) => {
        const color = i ? highlight : ink;
        const radius = 102;
        const meridians = range(
          8,
          (j) => `<ellipse rx="${radius * Math.sin(((j + 1) * Math.PI) / 16)}" ry="${radius}"/>`,
        );
        const parallels = range(11, (j) => {
          const angle = ((j - 5) * Math.PI) / 12;
          return `<ellipse cy="${radius * 0.97 * Math.sin(angle)}" rx="${radius * Math.cos(angle)}" ry="${radius * 0.243 * Math.cos(angle)}"/>`;
        });
        const triangle =
          path("M" + anchors.join(" L") + "Z", 'stroke-width="1.7"') +
          anchors
            .map(([x, y]) => dot(x, y, 4.5, color, `style="stroke:${paper};stroke-width:1.2"`))
            .join("");
        return `<g transform="translate(${133 + 134 * i} 150) rotate(${i ? 28 : -28})" stroke="${color}"><g opacity=".44" stroke-width=".7">${parallels}${meridians}</g><circle r="102" stroke-width="1.3"/>${triangle}</g>`;
      });
    } else if (name === "gesture") {
      // Planar joint chain. Each pose keeps both arm lengths fixed.
      const shoulder = [126, 137];
      function extend([x, y], length, angle) {
        const r = (angle * Math.PI) / 180;
        return [x + length * Math.cos(r), y + length * Math.sin(r)];
      }
      function pose(t) {
        const elbow = extend(shoulder, 89, 76 - 63 * t);
        const wrist = extend(elbow, 82, 19 - 87 * t);
        const tip = extend(wrist, 47, 18 - 69 * t);
        return [elbow, wrist, tip];
      }
      out += path(
        "M68 260Q67 208 72 166T91 111L93 94C77 87 72 65 78 51Q87 29 113 30Q141 30 142 54L149 67L142 70L140 84Q139 90 128 90L121 90L122 106Q151 113 151 141L158 260Z",
        `fill="${ink}" fill-opacity=".035" stroke-width="1.4"`,
      );
      out += path(
        "M93 94Q99 104 110 106 M121 90L109 86 M128 52H139 M121 59Q113 51 111 61T118 71 M78 147Q95 120 126 137 M91 111L95 244 M54 260H174",
        'opacity=".52"',
      );
      out += dot(135, 58, 1.65);
      out += path(
        "M" + range(61, (i) => pose(i / 60)[2].join(",") + " "),
        `stroke="${highlight}" stroke-dasharray="2 5"`,
      );
      out += range(7, (i) => {
        const [elbow, wrist, tip] = pose(i / 6);
        const color = i === 6 ? highlight : ink;
        return `<g stroke="${color}" opacity="${i === 6 ? 1 : 0.17 + 0.048 * i}">${path("M" + [shoulder, elbow, wrist, tip].join(" L"), `stroke-width="${i === 6 ? 2.6 : 1.25}"`)}${[elbow, wrist, tip].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${j === 2 ? 2.3 : 4.3}" stroke-width="1.5" fill="${j === 2 ? color : paper}"/>`).join("")}</g>`;
      });
      out += dot(...shoulder, 5, highlight);
      out += path("M166 60h32m-32 7h51m-51 7h23", `stroke="${highlight}" stroke-width="1.5"`);
    } else if (name === "video") {
      // One moving sun and a fixed horizon, rendered three ways.
      const frame = (i) => {
        const x = 66 + i * 99,
          y = 106 - i * 27;
        const ground = "M0 97 L23 75 L37 82 L70 39 L99 70 L116 53 L146 82 L146 122 H0Z";
        const ridge = "M0 108L23 91L47 103L82 71L97 85L110 78L146 108V122H0Z";
        const stroke = i === 2 ? highlight : ink;
        const texture = range(42, (j) => path(`M${j * 5 - 54} 123l85 -94`, 'stroke-width=".65"'));
        return `<g transform="translate(${x - 38} ${y})">
          <rect x="-5" y="-15" width="156" height="152" fill="${paper}" stroke-width="1.3"/>
          ${range(12, (j) => `<path d="M${j * 12 + 4} -8h5 M${j * 12 + 4} 130h5" stroke-width="3" opacity=".47"/>`)}
          <rect width="146" height="122" stroke-width=".75" fill="${ink}" fill-opacity="${i === 2 ? 0.94 : 0.02}"/>
          ${dot(31 + 12 * i, 37 - 5 * i, 16, i === 1 ? ink : highlight)}
          ${path(ground, `fill="${i === 2 ? highlight : paper}"`)}
          <clipPath id="${prefix}-ridge-${i}">${path(ground)}</clipPath>
          ${i === 1 ? `<g clip-path="url(#${prefix}-ridge-1)">${texture}</g>` : ""}
          ${path(ridge, `fill="${paper}" stroke="${stroke}"`)}
          ${range(5, (j) => path(`M${84 + j * 3} ${98 + j * 4}h${22 + j * 4}`, `stroke="${stroke}" opacity=".6"`))}
        </g>`;
      };
      out += range(3, frame);
    } else if (name === "cards") {
      const suits = [
        "M0 -18C-6 -8 -21 0 -13 9Q-8 15 -2 8L-6 18H6L2 8Q8 15 13 9C21 0 6 -8 0 -18Z",
        "M0 17C-6 8 -22 -3 -13 -12Q-7 -18 0 -10Q7 -18 13 -12C22 -3 6 8 0 17Z",
        "M-4 -3A8 8 0 1 1 4 -3A8 8 0 1 1 2 8L6 17H-6L-2 8A8 8 0 1 1 -4 -3Z",
        "M0 -18L13 0 0 18 -13 0Z",
      ];
      out += range(4, (i) => {
        const color = i % 2 ? highlight : ink;
        const corner = `<text x="-45" y="-59" font-family="Georgia,serif" font-size="19" fill="${color}">A</text><g transform="translate(-38 -44) scale(.4)">${path(suits[i])}</g>`;
        return `<g transform="rotate(${(i - 1.5) * 19} 200 327) translate(200 135)" fill="${color}" stroke="none">
          <rect x="-55" y="-84" width="110" height="168" rx="7" fill="${paper}" stroke="${ink}" stroke-width="1.5"/>
          ${corner}<g transform="rotate(180)">${corner}</g>
          <g transform="scale(1.5)">${path(suits[i])}</g>
        </g>`;
      });
    } else if (name === "story") {
      out += cinema(prefix);
    } else if (name === "stars") {
      // The same field twice, with one new point of light in the second exposure.
      function noise(i) {
        const v = Math.sin(i * 12.9898) * 43758.5453;
        return v - Math.floor(v);
      }
      const sky = range(230, (i) => {
        const x = noise(3 * i + 1) * 160 - 80,
          y = noise(3 * i + 2) * 160 - 80;
        if (Math.hypot(x - 22, y + 26) < 10) return "";
        const r = 0.45 + Math.pow(noise(3 * i + 3), 7) * 1.9;
        return dot(x, y, r, ink, `opacity="${0.3 + r / 3.6}"`);
      });
      out += range(
        2,
        (i) =>
          `<g transform="translate(${106 + 188 * i} 150)"><rect x="-85" y="-85" width="170" height="170" stroke-width=".9" opacity=".6"/>${sky}${
            i
              ? dot(22, -26, 4, highlight) +
                path(
                  "M22 -47v11 M22 -16v11 M1 -26h11 M32 -26h11",
                  `stroke="${highlight}" stroke-width="1.6"`,
                )
              : ""
          }</g>`,
      );
    } else if (name === "laugh") {
      // A stage mic and the audience's response.
      out += range(3, (row) =>
        range(11, (i) => {
          const x = 46 + i * 31,
            y = 201 + row * 21 - 0.00135 * (x - 200) ** 2;
          return `<g transform="translate(${x} ${y})" opacity="${0.34 + row * 0.25}"><circle r="5" fill="${paper}"/>${path("M-11 14Q0 -3 11 14")}</g>`;
        }),
      );
      out += `<g stroke-width="2.5" stroke="${highlight}" fill="${paper}">
        <rect x="181" y="52" width="38" height="72" rx="19"/>
        ${range(6, (i) => path(`M182 ${71 + i * 6}h12m12 0h12`))}
        ${path("M170 93v13a30 30 0 0 0 60 0V93M200 136V177M178 177H222", "fill='none'")}</g>`;
      out += range(
        2,
        (i) =>
          `<g transform="translate(200 86) scale(${i ? -1 : 1} 1)">${range(5, (j) => path(`M${42 + j * 14} ${-10 - j * 8}q${14 + j * 8} ${10 + j * 8} 0 ${20 + j * 16}`, `opacity="${1 - j * 0.16}" stroke-width="1.7"`))}</g>`,
      );
    } else if (name === "whispers") {
      out += path("M24 233H376M144 233V44H260V233", 'stroke-width="2"');
      out += path(
        "M145 233L178 217L369 269L233 233Z",
        `fill="${highlight}" stroke="none" opacity=".27"`,
      );
      out += path("M145 45L226 62V256L145 233Z", `fill="${paper}" stroke-width="2"`);
      out += path("M157 65L214 77V153L157 140Z M157 154L214 168V234L157 218Z", 'opacity=".44"');
      out += dot(216, 162, 4, highlight);
      out += range(49, (i) => {
        const t = i / 48,
          h =
            2 +
            19 *
              Math.sin(t * Math.PI) ** 2 *
              (1 + 0.65 * Math.sin(53 * t)) *
              (0.75 + 0.45 * Math.cos(t * 14));
        return path(`M${232 + i * 2.9} ${136 - h}v${h * 2}`, `stroke="${highlight}" stroke-width="1.5"`);
      });
    } else if (name === "rig") {
      const rows = [
        [55, 38],
        [75, 66],
        [103, 80],
        [126, 81],
        [148, 76],
        [174, 70],
        [195, 62],
        [216, 50],
        [236, 30],
        [245, 9],
      ];
      const pt = (i, j) => [
        200 + ((j - 4) * rows[i][1]) / 4,
        rows[i][0] + Math.cos((j * Math.PI) / 4) * (i - 3) * 1.5,
      ];
      const chain = (pts) => path("M" + pts.join("L"), 'stroke-width=".85" opacity=".48"');
      out +=
        range(rows.length, (i) => chain(Array.from({ length: 9 }, (_, j) => pt(i, j)))) +
        range(9, (j) => chain(rows.map((_, i) => pt(i, j))));
      out += range(rows.length - 1, (i) => range(8, (j) => chain([pt(i, j), pt(i + 1, j + 1)])));
      out += `<g stroke="${highlight}" stroke-width="2.2" fill="${paper}">
        ${path("M144 126Q166 101 188 126Q165 142 144 126Z M212 126Q234 101 256 126Q235 142 212 126Z M145 106Q160 91 185 102 M215 102Q240 91 255 106 M200 134L190 165L204 166M169 191Q200 215 231 191", "fill='none'")}
        ${[
          [144, 126],
          [188, 126],
          [212, 126],
          [256, 126],
          [190, 165],
          [169, 191],
          [200, 203],
          [231, 191],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6"/>`)
          .join("")}</g>`;
    } else if (name === "codebook") {
      const centers = [
        [91, 100],
        [139, 194],
        [207, 66],
        [258, 146],
        [305, 217],
      ];
      out += path(
        "M37 155L147 134L176 46 M147 134L195 173L181 256 M195 173L235 102L359 65 M235 102L176 46 M225 250L232 215L350 154 M195 173L232 215",
        'opacity=".55" stroke-dasharray="4 4"',
      );
      out += centers
        .map(
          ([x, y], i) =>
            range(19, (j) => {
              const a = 2.4 * j + i,
                r = 10 + 8 * Math.sqrt(j);
              return dot(
                x + r * Math.cos(a),
                y + r * Math.sin(a) * 0.75,
                2 + (j % 3) * 0.5,
                ink,
                'opacity=".7"',
              );
            }) +
            `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${highlight}" stroke="none"/>`,
        )
        .join("");
    } else if (name === "association") {
      out += range(3, (i) => {
        const y = 66 + 84 * i;
        return `<circle cx="94" cy="${y}" r="34"/>${range(6, (j) => path(`M128 ${y} C210 ${y} 218 ${113 + 15 * j} 284 ${150}`, 'opacity=".38"'))}`;
      });
      out +=
        path("M68 79L85 55L99 71L106 62L119 79ZM76 223H111M76 234H103M76 245H94", 'stroke-width="2"') +
        dot(106, 50, 4);
      out += range(13, (i) => path(`M${70 + i * 4} 150v${Math.sin(i * 2) * 18}`, 'stroke-width="2.6"'));
      out +=
        range(
          5,
          (j) =>
            `<circle cx="284" cy="150" r="${6 + 9 * j}" stroke="${highlight}" opacity="${1 - 0.16 * j}" stroke-width="2"/>`,
        ) + dot(284, 150, 6, highlight);
    } else if (name === "grace") {
      out += path(
        "M91 247V140Q92 69 200 28Q308 69 309 140V247 M102 247V142Q103 79 200 40Q297 79 298 142V247M62 247H338",
        'stroke-width="1.8"',
      );
      out += `<g transform="translate(200 126)" stroke="${highlight}"><circle r="60"/><circle r="54"/>${range(12, (i) => `<g transform="rotate(${i * 30})">${path("M0 -10Q-23 -30 0 -54Q23 -30 0 -10Z")}</g>`)}${dot(0, 0, 7, highlight)}</g>`;
      out += range(
        7,
        (i) =>
          `<g transform="translate(${128 + i * 24} ${210 + 8 * (i % 2)})"><rect x="-9" y="-6" width="18" height="12" rx="3"/>${dot(-3, 0, 1.5)}${dot(3, 0, 1.5)}${path("M0 -6V-11M-8 22V12H8V22")}</g>`,
      );
    } else if (name === "scene") {
      out += range(
        3,
        (
          i,
        ) => `<g transform="translate(200 ${77 + 66 * i})" stroke="${i === 1 ? highlight : ink}" stroke-width="1.6">
        ${path("M-126 0L0 -52L126 0L0 52Z", `fill="${paper}" fill-opacity=".86"`)}
        ${range(7, (j) => path(`M${-110 + j * 15.75} ${6.5 + 6.5 * j}l126 -52M${110 - j * 15.75} ${6.5 + 6.5 * j}l-126 -52`, 'opacity=".24" stroke-width=".9"'))}
        ${i === 0 ? path("M-32 -24L0 -37L32 -24L0 -10ZM-32 -24V4L0 18L32 4V-24M0 -10V18", `fill="${paper}"`) : i === 1 ? '<ellipse rx="39" ry="16"/>' : dot(0, 0, 4)}</g>`,
      );
      out += path("M74 77V209 M326 77V209 M200 129V261", 'stroke-dasharray="4 5" opacity=".55"');
    } else if (name === "director") {
      out += path("M37 52H363V248H37Z", 'stroke-width="1.8"');
      out += range(2, (i) =>
        path(`M${146 + 108 * i} 52V248M37 ${117 + i * 66}H363`, 'stroke-dasharray="4 5" opacity=".4"'),
      );
      out += path("M37 196L95 138L165 190L305 95L363 153V248H37Z", `fill="${ink}" fill-opacity=".05"`);
      out += `<circle cx="231" cy="117" r="23" fill="${paper}"/>${path("M176 248L185 171Q187 146 231 146Q275 146 277 171L286 248Z", `fill="${paper}"`)}`;
      out += range(2, (i) =>
        path(
          `M${115 + i * 53} ${79 + i * 6}h${203 - 86 * i}v${130 - 56 * i}h-${203 - 86 * i}Z`,
          `stroke="${highlight}" stroke-width="1.8"`,
        ),
      );
    } else if (name === "orbit") {
      out += range(
        3,
        (i) =>
          `<g transform="translate(200 150) rotate(${-60 + 60 * i})"><ellipse rx="139" ry="57" stroke-width="1.3"/>${dot(i === 1 ? -139 : 139, 0, 6, highlight)}</g>`,
      );
      out += path(
        "M174 137L200 123L226 137V164L200 178L174 164Z M174 137L200 151L226 137 M200 151V178",
        `stroke="${highlight}" stroke-width="2"`,
      );
    } else if (name === "ballot") {
      out += path("M104 150L159 116H294L326 150V240H104ZM104 150H326M140 133H274", 'stroke-width="2"');
      out += path(
        "M170 133L145 64L223 36L258 133Z",
        `stroke="${highlight}" stroke-width="2" fill="${paper}"`,
      );
      out += path("M178 92L194 102L215 67", `stroke="${highlight}" stroke-width="3"`);
      out += range(
        4,
        (i) =>
          `<rect x="${131 + i * 48}" y="182" width="24" height="24" rx="2"/>${i ? path(`M${107 + i * 48} 194h24`) : ""}`,
      );
    } else if (name === "dish") {
      out += path("M65 247H347 M132 247L176 168L219 247 M155 206H196M148 218H204", 'stroke-width="1.8"');
      out += `<g transform="translate(188 152) rotate(32)">${path("M-100 0Q0 112 100 0ZM-100 0L0 -69L100 0 M0 0V-69", `fill="${paper}" stroke-width="2"`)}
        ${range(9, (j) => path(`M${-80 + 20 * j} 0Q0 ${32 + j * 3} 0 56`, 'opacity=".55"'))}
        ${dot(0, -69, 5, highlight)}
        ${range(3, (i) => path(`M${-14 - i * 10} ${-84 - i * 11}q${14 + i * 10} ${-9 - 5 * i} ${28 + i * 20} 0`, `stroke="${highlight}" stroke-width="2"`))}</g>`;
      out += range(37, (i) =>
        dot(40 + ((i * 109) % 318), 28 + ((i * 23) % 132), (i % 3) * 0.45 + 0.6, ink, 'opacity=".55"'),
      );
    } else if (name === "traces") {
      out += path("M39 45V250H370", 'stroke-width="1.4"');
      out += range(6, (i) => path(`M39 ${50 + i * 36}H370`, 'stroke-dasharray="1 5" opacity=".3"'));
      out += range(7, (i) => path(`M${65 + i * 48} 250v5`));
      for (let i = 0; i < 8; i++) {
        const trace = Array.from({ length: 105 }, (_, j) => {
          const residual =
            Math.sin(j * 0.83 + i * 13) * 5 + Math.cos(j * 0.55 - i * 4) * 3 + Math.sin(j * 0.185) * 6;
          const y =
            63 + i * 13 + (166 - i * 12) * (1 - Math.exp(-j / (16 + i * 3))) + residual / (1 + 0.02 * j);
          return [46 + j * 3.04, y];
        });
        const focus = i === 7;
        out += path(
          "M" + trace.join("L"),
          focus ? `stroke="${highlight}" stroke-width="2.1"` : 'opacity=".45"',
        );
        if (focus) out += dot(...trace.at(-1), 4, highlight);
      }
    }
    return svg(out);
  }

  return illustration;
})();
