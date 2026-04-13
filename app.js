const phaseInput = document.getElementById('phase');
const phaseLabel = document.getElementById('phaseLabel');
const playPauseBtn = document.getElementById('playPauseBtn');
const speedInput = document.getElementById('speed');
const speedValue = document.getElementById('speedValue');

const views = {
  sagittal: document.getElementById('view-sagittal'),
  frontal: document.getElementById('view-frontal'),
  axial: document.getElementById('view-axial'),
  threeD: document.getElementById('view-3d')
};

let phase = 0;
let isPlaying = false;
let speed = 1;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function gaitPose(t) {
  const rad = t * Math.PI * 2;
  return {
    hipSwing: Math.sin(rad) * 18,
    kneeL: Math.max(0, Math.sin(rad + Math.PI / 8)) * 30,
    kneeR: Math.max(0, Math.sin(rad + Math.PI + Math.PI / 8)) * 30,
    armL: Math.sin(rad + Math.PI) * 20,
    armR: Math.sin(rad) * 20,
    pelvicShift: Math.sin(rad * 2) * 8,
    stepWidth: 16 + Math.sin(rad * 2) * 3
  };
}

function drawHuman(ctx, mode, t) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);

  const p = gaitPose(t);
  const cx = w * 0.5;
  const cy = h * 0.55;

  ctx.strokeStyle = '#1f4b80';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  const headY = cy - 70;
  const shoulderY = cy - 45;
  const hipY = cy;

  const phaseShift = Math.sin(t * Math.PI * 2) * 20;

  if (mode === 'sagittal') {
    drawSide(ctx, cx, headY, shoulderY, hipY, p, phaseShift);
  } else if (mode === 'frontal') {
    drawFront(ctx, cx, headY, shoulderY, hipY, p);
  } else if (mode === 'axial') {
    drawTop(ctx, cx, cy, p, t);
  } else {
    drawThreeD(ctx, cx, headY, shoulderY, hipY, p, phaseShift, t);
  }

  ctx.fillStyle = '#6b7c93';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Gait Cycle ${(t * 100).toFixed(0)}%`, 8, 16);
}

function drawSide(ctx, cx, headY, shoulderY, hipY, p, phaseShift) {
  const torsoX = cx + p.pelvicShift * 0.3;
  drawHeadTorso(ctx, torsoX, headY, shoulderY, hipY);

  const hipL = { x: torsoX - 4, y: hipY };
  const hipR = { x: torsoX + 4, y: hipY };

  const kneeL = { x: hipL.x + p.hipSwing * 0.5, y: hipY + 35 - p.kneeL * 0.2 };
  const ankleL = { x: kneeL.x + p.hipSwing * 0.35, y: hipY + 72 };
  const kneeR = { x: hipR.x - p.hipSwing * 0.5, y: hipY + 35 - p.kneeR * 0.2 };
  const ankleR = { x: kneeR.x - p.hipSwing * 0.35, y: hipY + 72 };

  drawLimb(ctx, hipL, kneeL, ankleL, '#2f80ed');
  drawLimb(ctx, hipR, kneeR, ankleR, '#1f4b80');

  drawArmsSide(ctx, torsoX, shoulderY, p, phaseShift);
  drawGround(ctx, hipY + 75, ctx.canvas.width);
}

function drawFront(ctx, cx, headY, shoulderY, hipY, p) {
  drawHeadTorso(ctx, cx, headY, shoulderY, hipY);

  const spread = p.stepWidth;
  const hipL = { x: cx - spread, y: hipY };
  const hipR = { x: cx + spread, y: hipY };
  const kneeL = { x: cx - spread * 1.1, y: hipY + 36 };
  const kneeR = { x: cx + spread * 1.1, y: hipY + 36 };
  const ankleL = { x: cx - spread * 1.2, y: hipY + 72 };
  const ankleR = { x: cx + spread * 1.2, y: hipY + 72 };

  drawLimb(ctx, hipL, kneeL, ankleL, '#2f80ed');
  drawLimb(ctx, hipR, kneeR, ankleR, '#1f4b80');

  ctx.strokeStyle = '#708090';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 22, shoulderY + p.armL * 0.2);
  ctx.lineTo(cx - 40, shoulderY + 34 + p.armL * 0.2);
  ctx.moveTo(cx + 22, shoulderY + p.armR * 0.2);
  ctx.lineTo(cx + 40, shoulderY + 34 + p.armR * 0.2);
  ctx.stroke();
}

function drawTop(ctx, cx, cy, p, t) {
  ctx.strokeStyle = '#1f4b80';
  ctx.lineWidth = 4;

  const stride = Math.sin(t * Math.PI * 2) * 28;
  const pelvisW = 34;

  ctx.beginPath();
  ctx.ellipse(cx, cy, pelvisW, 15, 0, 0, Math.PI * 2);
  ctx.stroke();

  const lFoot = { x: cx - p.stepWidth, y: cy + stride };
  const rFoot = { x: cx + p.stepWidth, y: cy - stride };

  ctx.beginPath();
  ctx.moveTo(cx - 9, cy + 10);
  ctx.lineTo(lFoot.x, lFoot.y);
  ctx.moveTo(cx + 9, cy + 10);
  ctx.lineTo(rFoot.x, rFoot.y);
  ctx.stroke();

  ctx.fillStyle = '#2f80ed';
  ctx.fillRect(lFoot.x - 8, lFoot.y - 4, 16, 8);
  ctx.fillStyle = '#1f4b80';
  ctx.fillRect(rFoot.x - 8, rFoot.y - 4, 16, 8);
}

function drawThreeD(ctx, cx, headY, shoulderY, hipY, p, phaseShift, t) {
  const depth = 14;
  drawSide(ctx, cx - 12, headY + 4, shoulderY + 4, hipY + 4, p, phaseShift);

  ctx.strokeStyle = 'rgba(17, 54, 100, .45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 8, hipY + 8);
  ctx.lineTo(cx - 8 + depth, hipY + 8 - depth);
  ctx.stroke();

  ctx.fillStyle = 'rgba(47, 128, 237, .4)';
  ctx.beginPath();
  ctx.arc(cx + depth * Math.sin(t * Math.PI * 2), hipY - depth, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeadTorso(ctx, x, headY, shoulderY, hipY) {
  ctx.beginPath();
  ctx.arc(x, headY, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, headY + 12);
  ctx.lineTo(x, shoulderY);
  ctx.lineTo(x, hipY);
  ctx.stroke();
}

function drawLimb(ctx, hip, knee, ankle, color) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(hip.x, hip.y);
  ctx.lineTo(knee.x, knee.y);
  ctx.lineTo(ankle.x, ankle.y);
  ctx.stroke();
}

function drawArmsSide(ctx, x, shoulderY, p, phaseShift) {
  ctx.strokeStyle = '#708090';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, shoulderY);
  ctx.lineTo(x + p.armL * 0.5, shoulderY + 30 + phaseShift * 0.03);
  ctx.moveTo(x, shoulderY);
  ctx.lineTo(x + p.armR * 0.5, shoulderY + 30 - phaseShift * 0.03);
  ctx.stroke();
}

function drawGround(ctx, y, width) {
  ctx.strokeStyle = '#b8c5d1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(width, y);
  ctx.stroke();
}

function render() {
  const t = phase / 100;
  Object.entries(views).forEach(([mode, canvas]) => {
    const ctx = canvas.getContext('2d');
    drawHuman(ctx, mode, t);
  });
  phaseLabel.textContent = `${phase.toFixed(0)}%`;
}

phaseInput.addEventListener('input', (e) => {
  phase = Number(e.target.value);
  render();
});

speedInput.addEventListener('input', (e) => {
  speed = Number(e.target.value);
  speedValue.textContent = `${speed.toFixed(1)}x`;
});

playPauseBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playPauseBtn.textContent = isPlaying ? currentI18n.pause : currentI18n.play;
});

function loop() {
  if (isPlaying) {
    phase = (phase + 0.45 * speed) % 100;
    phaseInput.value = phase;
    render();
  }
  requestAnimationFrame(loop);
}

const i18n = {
  ko: {
    title: '보행 생체역학 학습 허브',
    introTitle: '초등학생도 이해하는 보행 이야기',
    introBody: '우리는 걷을 때 몸의 여러 관절과 근육이 리듬을 맞추며 움직여요. 이 앱은 쉬운 설명으로 시작해서 전문가 수준까지 단계적으로 확장할 수 있게 설계됐어요.',
    viewerTitle: '보행 주기 4화면 보기',
    play: '재생',
    pause: '일시정지',
    speed: '속도',
    sagittal: 'Sagittal (측면)',
    frontal: 'Frontal (정면)',
    axial: 'Axial (축면/위에서)',
    threeD: '3D View',
    phase: '보행 주기',
    elementaryTitle: '초등학교 수준 핵심 학습',
    el1: '보행 주기: 발이 땅에 닿는 시기(입각기)와 공중으로 가는 시기(유각기)',
    el2: '무게중심: 몸이 넘어지지 않도록 균형을 잡는 점',
    el3: '관절 역할: 엉덩이, 무릎, 발목이 각자 역할을 나눠 걷기 도움',
    el4: '팔의 흔들림: 다리와 반대로 흔들리며 균형 유지',
    educationTitle: '교육 자료 모듈',
    historyTitle: '보행분석의 역사',
    historyBody: '초기 사진 연속촬영부터 현대 3D 모션캡처까지의 발전 과정을 학습합니다.',
    theoryTitle: '이론의 변천',
    theoryBody: '정적 해부학 중심 설명에서 동적 생체역학 및 신경조절 모델로 확장된 배경을 이해합니다.',
    consensusTitle: '최신 컨센서스와 임상 적용',
    consensusBody: '정상 보행 범위, 보행속도, 대칭성, 기능적 지표를 환자 평가와 연결합니다.',
    opensimTitle: 'OpenSim 프로젝트 활용',
    opensimBody: '근골격 모델 기반 시뮬레이션 도구의 목적과 재활 연구에서의 사용 예를 소개합니다.',
    readingTitle: '더 읽어보기 (단계별)',
    lvlMiddle: '중학생 수준',
    lvlMiddleBody: '힘, 속도, 가속도의 개념과 보행 시 각 관절의 기본 각도 변화를 배웁니다.',
    lvlHigh: '고등학생 수준',
    lvlHighBody: '지면반력, 모멘트암, 에너지 효율의 기초를 그래프로 이해합니다.',
    lvlCollege: '대학생 수준',
    lvlCollegeBody: '운동학·운동역학 분석과 근전도(EMG) 해석의 연결을 학습합니다.',
    lvlExpert: '생체역학 전문가 수준',
    lvlExpertBody: '역동역학(inverse dynamics), 최적화 기반 근육 추정, 모델 검증 전략을 다룹니다.',
    lvlMedical: '물리치료사/재활의학 전문의 수준',
    lvlMedicalBody: '환자군별 병적 보행 패턴과 검사-중재-재평가 흐름을 사례 중심으로 구성합니다.',
    refsTitle: '참고 문헌/프로젝트'
  },
  en: {
    title: 'Gait Biomechanics Learning Hub',
    introTitle: 'Walking Science for Young Learners',
    introBody: 'When we walk, joints and muscles work together in rhythm. This app starts with child-friendly explanations and is designed to scale up toward professional-level biomechanics.',
    viewerTitle: '4-View Gait Cycle Explorer',
    play: 'Play',
    pause: 'Pause',
    speed: 'Speed',
    sagittal: 'Sagittal (Side)',
    frontal: 'Frontal (Front)',
    axial: 'Axial (Top)',
    threeD: '3D View',
    phase: 'Gait Cycle',
    elementaryTitle: 'Elementary-Level Core Learning',
    el1: 'Gait cycle: stance phase (foot on ground) and swing phase (foot in air)',
    el2: 'Center of mass: the body balances to avoid falling',
    el3: 'Joint roles: hip, knee, and ankle share tasks to support walking',
    el4: 'Arm swing: opposite arm and leg movement helps stability',
    educationTitle: 'Educational Modules',
    historyTitle: 'History of Gait Analysis',
    historyBody: 'Learn the evolution from sequential photography to modern 3D motion capture.',
    theoryTitle: 'Shifts in Theory',
    theoryBody: 'Understand how explanations expanded from static anatomy to dynamic biomechanics and motor control.',
    consensusTitle: 'Current Consensus & Clinical Use',
    consensusBody: 'Connect normative gait ranges, speed, symmetry, and function metrics to patient evaluation.',
    opensimTitle: 'OpenSim in Practice',
    opensimBody: 'Introduce musculoskeletal simulation goals and examples in rehabilitation research.',
    readingTitle: 'Further Reading by Level',
    lvlMiddle: 'Middle School',
    lvlMiddleBody: 'Learn basic force, velocity, acceleration, and simple joint-angle changes in gait.',
    lvlHigh: 'High School',
    lvlHighBody: 'Explore ground reaction force, moment arm, and energy efficiency with graphs.',
    lvlCollege: 'College',
    lvlCollegeBody: 'Study kinematics/kinetics and their relationship with EMG interpretation.',
    lvlExpert: 'Biomechanics Expert',
    lvlExpertBody: 'Cover inverse dynamics, optimization-based muscle estimation, and model validation.',
    lvlMedical: 'PT/PM&R Specialist',
    lvlMedicalBody: 'Use case-based workflows for pathological gait patterns, assessment, intervention, and reassessment.',
    refsTitle: 'References / Projects'
  }
};

let currentLang = 'ko';
let currentI18n = i18n.ko;

function applyLanguage(lang) {
  currentLang = lang;
  currentI18n = i18n[lang];
  document.getElementById('title').textContent = currentI18n.title;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (currentI18n[key]) el.textContent = currentI18n[key];
  });
  playPauseBtn.textContent = isPlaying ? currentI18n.pause : currentI18n.play;
  document.getElementById('btn-ko').classList.toggle('active', lang === 'ko');
  document.getElementById('btn-en').classList.toggle('active', lang === 'en');
}

document.getElementById('btn-ko').addEventListener('click', () => applyLanguage('ko'));
document.getElementById('btn-en').addEventListener('click', () => applyLanguage('en'));

applyLanguage('ko');
render();
loop();
