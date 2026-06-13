const header = document.querySelector("[data-elevate]");
const cursorAura = document.querySelector("#cursorAura");
const loader = document.querySelector("#loader");
const loaderStatus = document.querySelector("#loaderStatus");
const loaderBar = document.querySelector("#loaderBar");
const assistantToggle = document.querySelector("#assistantToggle");
const assistantPanel = document.querySelector("#assistantPanel");
const assistantClose = document.querySelector("#assistantClose");
const promptButtons = document.querySelectorAll(".assistant-prompts button");
const tiltItems = document.querySelectorAll("[data-tilt]");
const magneticItems = document.querySelectorAll(".magnetic");
const revealItems = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll("[data-count]");
const filters = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll(".project-card");
const compareRange = document.querySelector("#compareRange");
const comparison = document.querySelector("#comparison");
const comparisonAfter = document.querySelector("#comparisonAfter");
const reviewCards = document.querySelectorAll(".review-card");
const toolButtons = document.querySelectorAll(".tool-card");
const toolOutput = document.querySelector("#toolOutput");
const galaxyCanvas = document.querySelector("#webglScene");
const galaxyCtx = galaxyCanvas.getContext("2d");
const sparkCanvas = document.querySelector("#sparkScene");
const sparkCtx = sparkCanvas.getContext("2d");

let width = 0;
let height = 0;
let particles = [];
let sparks = [];
let lightning = [];
let mouseX = 0.5;
let mouseY = 0.5;
let reviewIndex = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;

  [galaxyCanvas, sparkCanvas].forEach((canvas) => {
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  });

  galaxyCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  sparkCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  createParticles();
}

function createParticles() {
  const count = Math.min(220, Math.max(100, Math.floor(width / 7)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 0.9 + 0.1,
    vx: (Math.random() - 0.5) * 0.42,
    vy: (Math.random() - 0.5) * 0.42,
    r: Math.random() * 1.9 + 0.5
  }));
}

function createLightning() {
  if (Math.random() > 0.018) return;
  const startX = Math.random() * width;
  const points = Array.from({ length: 7 }, (_, index) => ({
    x: startX + (Math.random() - 0.5) * 180,
    y: index * (height / 6) + Math.random() * 40
  }));
  lightning.push({ points, life: 10 });
}

function drawGalaxy() {
  galaxyCtx.clearRect(0, 0, width, height);
  const gradient = galaxyCtx.createRadialGradient(width * mouseX, height * mouseY, 0, width * mouseX, height * mouseY, Math.max(width, height) * 0.78);
  gradient.addColorStop(0, "rgba(140, 77, 255, 0.2)");
  gradient.addColorStop(0.34, "rgba(27, 108, 255, 0.11)");
  gradient.addColorStop(1, "rgba(4, 3, 10, 0)");
  galaxyCtx.fillStyle = gradient;
  galaxyCtx.fillRect(0, 0, width, height);

  particles.forEach((particle, index) => {
    const depthSpeed = particle.z * 1.5;
    particle.x += particle.vx * depthSpeed + (mouseX - 0.5) * particle.z * 0.35;
    particle.y += particle.vy * depthSpeed + (mouseY - 0.5) * particle.z * 0.35;

    if (particle.x < -20) particle.x = width + 20;
    if (particle.x > width + 20) particle.x = -20;
    if (particle.y < -20) particle.y = height + 20;
    if (particle.y > height + 20) particle.y = -20;

    const alpha = 0.24 + particle.z * 0.68;
    galaxyCtx.beginPath();
    galaxyCtx.arc(particle.x, particle.y, particle.r * (0.8 + particle.z), 0, Math.PI * 2);
    galaxyCtx.fillStyle = index % 4 === 0 ? `rgba(77, 232, 255, ${alpha})` : `rgba(187, 126, 255, ${alpha})`;
    galaxyCtx.shadowColor = index % 4 === 0 ? "#4de8ff" : "#b832ff";
    galaxyCtx.shadowBlur = 15 * particle.z;
    galaxyCtx.fill();
  });

  createLightning();
  lightning.forEach((bolt) => {
    galaxyCtx.beginPath();
    bolt.points.forEach((point, index) => {
      if (index === 0) galaxyCtx.moveTo(point.x, point.y);
      else galaxyCtx.lineTo(point.x, point.y);
    });
    galaxyCtx.strokeStyle = `rgba(130, 210, 255, ${bolt.life / 16})`;
    galaxyCtx.lineWidth = 1.4;
    galaxyCtx.shadowColor = "#8c4dff";
    galaxyCtx.shadowBlur = 24;
    galaxyCtx.stroke();
    bolt.life -= 1;
  });
  lightning = lightning.filter((bolt) => bolt.life > 0);
  galaxyCtx.shadowBlur = 0;
  requestAnimationFrame(drawGalaxy);
}

function drawSparks() {
  sparkCtx.clearRect(0, 0, width, height);
  sparks.forEach((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.life -= 1;
    spark.size *= 0.96;
    sparkCtx.beginPath();
    sparkCtx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    sparkCtx.fillStyle = `rgba(${spark.tint}, ${Math.max(spark.life / 28, 0)})`;
    sparkCtx.shadowColor = spark.tint.includes("77") ? "#4de8ff" : "#b832ff";
    sparkCtx.shadowBlur = 14;
    sparkCtx.fill();
  });
  sparks = sparks.filter((spark) => spark.life > 0);
  requestAnimationFrame(drawSparks);
}

function setCursorAura(event) {
  mouseX = event.clientX / window.innerWidth;
  mouseY = event.clientY / window.innerHeight;
  cursorAura.style.left = `${event.clientX}px`;
  cursorAura.style.top = `${event.clientY}px`;
  cursorAura.style.opacity = "1";

  for (let index = 0; index < 4; index += 1) {
    sparks.push({
      x: event.clientX,
      y: event.clientY,
      vx: (Math.random() - 0.5) * 2.4,
      vy: (Math.random() - 0.5) * 2.4,
      size: Math.random() * 2.8 + 1,
      life: 22 + Math.random() * 12,
      tint: Math.random() > 0.5 ? "77, 232, 255" : "184, 50, 255"
    });
  }
}

function updateHeader() {
  header.classList.toggle("is-shrunk", window.scrollY > 24);
}

function attachTilt(item) {
  item.addEventListener("pointermove", (event) => {
    const box = item.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    item.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-2px)`;
  });

  item.addEventListener("pointerleave", () => {
    item.style.transform = "";
  });
}

function attachMagnet(item) {
  item.addEventListener("pointermove", (event) => {
    const box = item.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    item.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
  });

  item.addEventListener("pointerleave", () => {
    item.style.transform = "";
  });
}

function animateCounter(counter) {
  const target = Number(counter.dataset.count);
  const duration = 1000;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    counter.textContent = Math.floor(target * progress);
    if (progress < 1) requestAnimationFrame(step);
    else counter.textContent = target;
  }

  requestAnimationFrame(step);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        if (entry.target.hasAttribute("data-count")) animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

function setFilter(value) {
  filters.forEach((filter) => filter.classList.toggle("is-active", filter.dataset.filter === value));
  projectCards.forEach((card) => {
    const visible = value === "all" || card.dataset.kind === value;
    card.classList.toggle("is-hidden", !visible);
  });
}

function updateComparison(value) {
  comparison.style.setProperty("--split", `${value}%`);
  comparisonAfter.style.width = `${value}%`;
}

function rotateReviews() {
  reviewCards.forEach((card, index) => card.classList.toggle("is-active", index === reviewIndex));
  reviewIndex = (reviewIndex + 1) % reviewCards.length;
}

const toolResponses = {
  "Thumbnail Title Generator": "Title ideas:\n- I Built the Ultimate GTA Aura Setup\n- This Edit Looks Like a Movie\n- The ROBIX Thumbnail System Changed Everything",
  "Poster Prompt Generator": "Poster prompt:\nCreate a cinematic purple-blue esports poster with chrome title, lightning aura, dramatic rim light, deep shadows, and premium GFX overlays.",
  "YouTube Bio Generator": "Bio:\nCreator of cinematic gameplay, high-energy edits, and premium visual stories powered by ROBIX.AI aura design.",
  "Channel Name Generator": "Channel names:\n- AuraVerse\n- ChromeRush\n- RobixDrive\n- NeonCreator\n- VortexPlays",
  "Brand Color Generator": "Brand palette:\nElectric Purple #B832FF\nCobalt Blue #1B6CFF\nAura Cyan #4DE8FF\nVoid Black #03030A\nChrome White #F8F7FF",
  "AI Design Brief Builder": "Brief:\nGoal: premium creator launch visual\nAudience: gamers and social viewers\nStyle: dark luxury, chrome, purple-blue aura\nDeliverables: poster, thumbnail, social crop, web hero"
};

function setToolOutput(name) {
  toolOutput.textContent = toolResponses[name] || "ROBIX.AI generated a premium starter concept.";
}

function runLoader() {
  const steps = [0, 25, 50, 75, 100];
  steps.forEach((step, index) => {
    setTimeout(() => {
      loaderStatus.textContent = `${step}%`;
      loaderBar.style.width = `${step}%`;
      if (step === 100) {
        setTimeout(() => loader.classList.add("is-hidden"), 350);
      }
    }, index * 260);
  });
}

window.addEventListener("load", runLoader);
window.addEventListener("resize", resizeCanvas);
window.addEventListener("scroll", updateHeader);
window.addEventListener("pointermove", setCursorAura);
document.addEventListener("pointerleave", () => {
  cursorAura.style.opacity = "0";
});

filters.forEach((filter) => filter.addEventListener("click", () => setFilter(filter.dataset.filter)));
compareRange.addEventListener("input", () => updateComparison(compareRange.value));
assistantToggle.addEventListener("click", () => assistantPanel.classList.toggle("is-open"));
assistantClose.addEventListener("click", () => assistantPanel.classList.remove("is-open"));

promptButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setToolOutput(button.textContent);
    document.querySelector("#tools").scrollIntoView({ behavior: "smooth" });
    assistantPanel.classList.remove("is-open");
  });
});

toolButtons.forEach((button) => {
  button.addEventListener("click", () => setToolOutput(button.dataset.tool));
});

tiltItems.forEach(attachTilt);
magneticItems.forEach(attachMagnet);
revealItems.forEach((item) => observer.observe(item));
counters.forEach((counter) => observer.observe(counter));

resizeCanvas();
drawGalaxy();
drawSparks();
updateHeader();
updateComparison(compareRange.value);
rotateReviews();
setInterval(rotateReviews, 3600);