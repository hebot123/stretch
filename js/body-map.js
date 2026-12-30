// Body map artwork.
//
// The figure is drawn in the same line-art style as the stretch illustrations,
// and every muscle is its own shape: the shape you see IS the click target, so
// the artwork and the hit areas can never drift apart.
//
// How to edit: coordinates are [x, y] in a 400 x 970 space whose centre line is
// x = 0. Only the right-hand half (x > 0) is written down; it is mirrored
// automatically. Points are joined with a smooth curve; add a third value
// ([x, y, 1]) to make a point a sharp corner. Shapes may overshoot the
// silhouette - they are clipped to it.

const BODY_VIEWBOX = '-200 8 400 970';

// Right half of the silhouette, from the neck round the arm and leg to the crotch.
const BODY_OUTLINE = [
    [25, 160, 1], [26, 188], [34, 204], [58, 214], [86, 221], [107, 236], [117, 264],
    [122, 300], [129, 340], [139, 374], [153, 408], [162, 444], [168, 482],
    [177, 502], [187, 526], [191, 552], [189, 576], [183, 593], [176, 596], [171, 590], [172, 562, 1],
    [168, 572], [160, 570], [154, 548], [151, 524], [152, 504], [149, 484],
    [132, 448], [116, 410], [108, 376], [98, 338], [86, 292, 1],
    [83, 322], [74, 356], [68, 384], [72, 412], [87, 450], [97, 500], [99, 552],
    [95, 620], [87, 690], [81, 728], [84, 768], [84, 810], [77, 864], [72, 906],
    [78, 928], [92, 944], [97, 957], [88, 965], [66, 967], [47, 964], [41, 952],
    [44, 930], [44, 904], [38, 846], [31, 792], [29, 742], [28, 706], [19, 640],
    [8, 578], [0, 534, 1]
];

const HEAD_OUTLINE = {
    front: [[0, 48], [28, 55], [45, 78], [47, 110], [41, 144], [22, 173], [0, 182]],
    back: [[0, 48], [28, 55], [45, 78], [48, 108], [43, 136], [27, 158, 1], [12, 162], [0, 163]]
};

// Non-interactive line work: { points, closed, fill, single }.
// `single` marks shapes on the centre line that must not be mirrored.
const BODY_DETAILS = {
    front: [
        { points: [[42, 119, 1], [51, 110], [55, 121], [51, 139], [38, 146, 1]], fill: 'skin', back: true },
        { points: [[0, 60], [21, 54], [28, 42], [20, 28], [0, 23]], half: true, fill: 'skin', back: true },
        { points: [[43, 138, 1], [38, 114], [34, 94], [20, 85], [0, 87, 1]] },
        { points: [[0, 394, 1], [0, 403, 1]], single: true },
        { points: [[30, 746, 1], [37, 758], [48, 761]] },
        { points: [[80, 730, 1], [74, 746], [66, 753]] },
        { points: [[172, 562, 1], [172, 550], [169, 538]] },
        { points: [[180, 592, 1], [182, 574], [180, 556]] },
        { points: [[56, 966, 1], [57, 956]] },
        { points: [[66, 967, 1], [66, 957]] },
        { points: [[75, 967, 1], [74, 957]] },
        { points: [[84, 966, 1], [82, 956]] }
    ],
    back: [
        { points: [[42, 119, 1], [52, 110], [56, 121], [52, 139], [38, 146, 1]], fill: 'skin', back: true },
        { points: [[0, 50], [17, 57], [23, 73], [17, 89], [0, 96]], half: true, fill: 'skin' },
        { points: [[112, 383, 1], [120, 388], [129, 384]] },
        { points: [[36, 738, 1], [52, 744], [70, 738]] },
        { points: [[172, 562, 1], [172, 550], [169, 538]] },
        { points: [[180, 592, 1], [182, 574], [180, 556]] },
        { points: [[46, 936, 1], [51, 945], [64, 945], [72, 934]] }
    ]
};

// Clickable muscles. `id` is a key of muscleData in app.js.
const BODY_MUSCLES = {
    front: [
        { id: 'upper-traps', points: [[28, 176, 1], [30, 196], [44, 209], [82, 219, 1], [60, 225], [33, 226, 1], [31, 212]] },
        { id: 'neck-front', points: [[25, 165, 1], [25, 188], [27, 208], [21, 222], [6, 232, 1], [7, 218], [18, 194]] },
        { id: 'neck-front', points: [[0, 180, 1], [16, 172, 1], [15, 190], [6, 210], [0, 227, 1]], half: true },

        { id: 'shoulder-front', points: [[82, 223, 1], [106, 230], [121, 262], [126, 300, 1], [116, 312], [108, 294], [97, 262], [80, 236, 1]] },
        { id: 'chest', points: [[3, 240, 1], [16, 234], [44, 232], [76, 239, 1], [91, 262], [98, 285, 1], [82, 299], [62, 312], [34, 315], [12, 306], [3, 292, 1]] },

        { id: 'biceps', points: [[102, 293, 1], [111, 308], [121, 334], [125, 358], [118, 372, 1], [109, 358], [101, 332], [95, 306]] },
        { id: 'forearms', points: [[112, 382, 1], [124, 376], [136, 372, 1], [156, 408], [166, 446], [168, 478, 1], [158, 482], [149, 484, 1], [130, 448], [114, 410]] },

        { id: 'abdominals', points: [[3, 311, 1], [16, 315], [31, 320, 1], [34, 332], [32, 344, 1], [18, 345], [3, 342, 1]] },
        { id: 'abdominals', points: [[3, 347, 1], [18, 350], [32, 349, 1], [34, 364], [31, 380, 1], [18, 381], [3, 378, 1]] },
        { id: 'abdominals', points: [[3, 383, 1], [18, 386], [31, 385, 1], [34, 426], [24, 470], [3, 506, 1]] },
        { id: 'abdominals', points: [[37, 321, 1], [62, 318], [90, 302, 1], [84, 340], [74, 384], [80, 420, 1], [58, 428], [38, 444, 1], [39, 400], [39, 350]] },

        { id: 'hip-flexors', points: [[37, 451, 1], [56, 436], [77, 428, 1], [73, 456], [56, 490], [34, 514], [12, 528, 1], [10, 508], [27, 480]] },
        { id: 'it-band', points: [[82, 434, 1], [94, 470], [102, 510], [102, 560], [98, 630], [88, 694, 1], [85, 640], [88, 580], [84, 520], [76, 470]] },

        { id: 'quadriceps', points: [[70, 476, 1], [81, 520], [84, 574], [80, 640], [80, 690], [73, 710, 1], [68, 680], [68, 620], [66, 550]] },
        { id: 'quadriceps', points: [[66, 484, 1], [63, 550], [65, 620], [63, 670], [55, 708, 1], [46, 670], [37, 610], [34, 560], [46, 512]] },
        { id: 'quadriceps', points: [[34, 598, 1], [42, 668], [51, 710, 1], [42, 722], [32, 710], [26, 672], [26, 630]] },

        { id: 'calves', points: [[33, 768, 1], [42, 790], [47, 826], [48, 866, 1], [38, 846], [28, 796]] },
        { id: 'shins', points: [[58, 762, 1], [72, 776], [75, 812], [68, 860], [60, 902, 1], [55, 902, 1], [54, 860], [52, 806]] }
    ],
    back: [
        { id: 'levator-scapulae', points: [[15, 154, 1], [29, 154, 1], [26, 180], [33, 205, 1], [23, 203], [16, 184]] },
        { id: 'trapezius', points: [[2, 154, 1], [11, 154, 1], [13, 190], [24, 208], [56, 212], [90, 222, 1], [64, 239], [30, 246], [2, 252, 1]] },

        { id: 'shoulder-back', points: [[92, 226, 1], [108, 234], [120, 264], [124, 300, 1], [112, 296], [92, 272], [70, 246, 1]] },
        { id: 'rhomboids', points: [[3, 258, 1], [30, 252], [38, 251, 1], [34, 278], [32, 312, 1], [16, 304], [3, 292, 1]] },
        { id: 'upper-back', points: [[45, 251, 1], [64, 248, 1], [84, 272], [96, 290, 1], [84, 306], [62, 314], [38, 314, 1], [39, 280]] },

        { id: 'mid-back', points: [[3, 299, 1], [18, 311], [24, 330], [22, 376, 1], [3, 376, 1]] },
        { id: 'lats', points: [[29, 319, 1], [58, 320], [90, 306, 1], [84, 340], [70, 382, 1], [48, 386], [27, 398, 1], [29, 360]] },

        { id: 'triceps', points: [[96, 288, 1], [110, 302], [125, 306, 1], [130, 340], [136, 368, 1], [124, 374], [110, 372, 1], [100, 340]] },
        { id: 'forearms', points: [[112, 394, 1], [126, 392], [142, 382, 1], [156, 408], [166, 446], [168, 478, 1], [158, 482], [149, 484, 1], [130, 448], [114, 410]] },

        { id: 'lumbar-erectors', points: [[3, 382, 1], [22, 382, 1], [25, 412], [24, 440, 1], [12, 454], [3, 464, 1]] },
        { id: 'ql', points: [[29, 403, 1], [48, 392], [70, 388, 1], [74, 412], [80, 428, 1], [56, 430], [30, 438, 1]] },

        { id: 'glute-medius', points: [[30, 444, 1], [56, 436], [82, 434, 1], [94, 470], [97, 494, 1], [76, 474], [50, 460], [26, 454, 1]] },
        { id: 'glutes', points: [[3, 474, 1], [22, 459, 1], [50, 466], [76, 482], [91, 506, 1], [90, 540], [70, 562], [36, 564], [12, 552], [3, 530, 1]] },

        { id: 'it-band', points: [[98, 504, 1], [104, 560], [98, 630], [88, 696, 1], [87, 640], [92, 570]] },
        { id: 'hamstrings', points: [[52, 571, 1], [74, 567], [87, 558, 1], [85, 620], [80, 690], [73, 726, 1], [62, 690], [53, 630]] },
        { id: 'hamstrings', points: [[12, 562, 1], [28, 570], [47, 571, 1], [48, 630], [44, 690], [35, 726, 1], [28, 700], [20, 640]] },

        { id: 'calves', points: [[56, 754, 1], [74, 750], [88, 774], [84, 816], [72, 846, 1], [62, 842], [56, 826, 1]] },
        { id: 'calves', points: [[51, 754, 1], [38, 748], [28, 768], [31, 804], [40, 852, 1], [48, 846], [51, 826, 1]] },
        { id: 'achilles', points: [[53, 834, 1], [59, 848], [72, 853, 1], [68, 880], [64, 906], [66, 934, 1], [58, 938], [50, 934, 1], [52, 906], [49, 882], [42, 860, 1], [50, 850]] }
    ]
};

// Catmull-Rom spline through the points, emitted as cubic beziers.
// A corner point gets no tangent, so the curve arrives and leaves sharply.
function splinePath(points, closed) {
    const n = points.length;
    const at = i => closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
    const tangent = i => {
        if (at(i)[2]) return [0, 0];
        return [(at(i + 1)[0] - at(i - 1)[0]) / 6, (at(i + 1)[1] - at(i - 1)[1]) / 6];
    };
    const r = v => Math.round(v * 10) / 10;

    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
        const [p, q] = [at(i), at(i + 1)];
        const [t, u] = [tangent(i), tangent(i + 1)];
        d += `C${r(p[0] + t[0])} ${r(p[1] + t[1])} ${r(q[0] - u[0])} ${r(q[1] - u[1])} ${q[0]} ${q[1]}`;
    }
    return closed ? d + 'Z' : d;
}

const mirrorPoints = points => points.map(([x, y, corner]) => [-x, y, corner]);

// Join a right-hand half (starting and ending on the centre line) to its mirror image.
function wholeFromHalf(points) {
    const left = mirrorPoints(points).reverse().filter(([x]) => x !== 0);
    return points.concat(left);
}

// All the path strings needed to draw one shape on both sides of the body.
function shapePaths({ points, closed, half, single }) {
    if (half) return [splinePath(wholeFromHalf(points), true)];
    if (single) return [splinePath(points, closed)];
    return [splinePath(points, closed), splinePath(mirrorPoints(points), closed)];
}

function renderBodyMap(view, nameOf) {
    const clipId = `body-clip-${view}`;
    const silhouette = splinePath(BODY_OUTLINE.concat(mirrorPoints(BODY_OUTLINE).reverse().slice(1)), true);

    const detail = d => shapePaths(d)
        .map(p => `<path class="body-line${d.fill ? ' body-skin' : ''}" d="${p}"/>`).join('');
    const details = BODY_DETAILS[view];

    // One <g> per muscle: hovering or focusing any part lights up the whole muscle.
    const shapesById = new Map();
    BODY_MUSCLES[view].forEach(m => {
        const paths = shapePaths({ ...m, closed: true });
        shapesById.set(m.id, (shapesById.get(m.id) || []).concat(paths));
    });
    const muscles = [...shapesById].map(([id, paths]) => `
        <g class="muscle-group" data-muscle="${id}" tabindex="0" role="button" aria-label="${nameOf(id)}">
            ${paths.map(p => `<path d="${p}"/>`).join('')}
        </g>`).join('');

    return `
        <svg class="body-map" viewBox="${BODY_VIEWBOX}" role="group" aria-label="Muscle map, ${view} view">
            <defs><clipPath id="${clipId}"><path d="${silhouette}"/></clipPath></defs>
            ${details.filter(d => d.back).map(detail).join('')}
            <path class="body-skin" d="${silhouette}"/>
            <g clip-path="url(#${clipId})">${muscles}</g>
            <path class="body-line" d="${silhouette}"/>
            <path class="body-line body-skin" d="${splinePath(wholeFromHalf(HEAD_OUTLINE[view]), true)}"/>
            ${details.filter(d => !d.back).map(detail).join('')}
        </svg>`;
}
