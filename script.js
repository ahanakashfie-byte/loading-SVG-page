
gsap.registerPlugin(SplitText);



gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const obj = {
  value: 0,
}

const loader = document.querySelector('.page-load')

gsap.to(obj, {
  value: 100,
  duration: 2,
  ease: 'none',
  delay: 0.8,
  onUpdate: () => {
    loader.textContent = `${Math.round(obj.value)}%`
  },
  onComplete: () => {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',

      onComplete: () => {
        tl.play()
      }
    })
  },
})

const tl = gsap.timeline({ paused: true });

gsap.set([".title h1", ".subtitle p"], {
  yPercent: 110,
});

tl.to(".loader", {
  yPercent: -100,
  duration: 1.8,
  ease: 'expo',
}).from(".hero-bg img", {
  scale: 1.5,
  duration: 1.23,
  ease: 'expo.out',

}, "-=1.1",
).to([".title h1", ".subtitle p"], {
  yPercent: 0,
  duration: 1.3,
  ease: "power3.out"
}, "<")


const path = document.getElementById('stroke-path');

if (path) {
  gsap.fromTo(
    path,
    { drawSVG: '0%' },
    {
      drawSVG: '100%',
      ease: 'none',
      duration: 1.3,
      scrollTrigger: {
        trigger: '.grid',
        start: 'top 30%',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    }
  );
}

const cards = gsap.utils.toArray('.card-title');
const cardTextSelector = '.card-title-heading h1, .card-title-copy p';

if (cards.length) {
  gsap.set(cardTextSelector, { yPercent: 110 });

  const cardTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.grid',
      start: 'top 40%',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  cards.forEach((card) => {
    cardTimeline.to(card.querySelectorAll(cardTextSelector), {
      yPercent: 0,

      ease: 'none',
      stagger: 0.23,
    });
  });
}

gsap.fromTo(
  ".heading-mask h1",
  { yPercent: 110 },
  {
    yPercent: 0,
    ease: "power2.inOut",
    duration: 0.8,
    scrollTrigger: {
      trigger: ".heading",
      start: "top 60%",
      end: "bottom 80%",
      scrub: 1,
      invalidateOnRefresh: true,
    },
  }
)

const curlySvg = document.getElementById("curly-path");



if (curlySvg) {
  gsap.fromTo(
    curlySvg,
    { drawSVG: '0%' },
    {
      drawSVG: '100%',
      ease: 'none',
      duration: 0.8,
      scrollTrigger: {
        trigger: '.heading',
        start: 'top 80%',
        end: 'bottom 80%',
        scrub: 1,
        invalidateOnRefresh: true,
      },
    }
  );
}


//svg hover effect 

const imageCard = document.querySelectorAll(".image-card");

imageCard.forEach((card) => {
  const paths = card.querySelectorAll(".svg-stroke path");
  const imageTitle = card.querySelector(".img-title h2");
  const split = SplitText.create(imageTitle, {
    type: "words",
    mask: "words",
  });

  gsap.set(split.words, {
    yPercent: 100,
  });

  paths.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });
  });

  const timel = gsap.timeline({ paused: true });

  timel
    .to(paths, {
      strokeDashoffset: 0,
      duration: 1.5,
      attr: {"stroke-width": 60,},
      ease: "power2.out",
      stagger: 0.15,
    })
    .to(split.words, {
      yPercent: 0,
      duration: 0.75,
      ease: "power2.out",
      stagger: 0.075,
    }, "<");

  card.addEventListener("mouseenter", () => timel.restart());
  card.addEventListener("mouseleave", () => timel.reverse());
});

const config = {
  smoothing: 0.1,
  movementsThreshold: 0.01,
  sizeFromSpeed: 3,
};

const content = document.querySelector(".hidden-content");
const smudgeSvg = document.querySelector(".smudge-revealer");
const blobs = document.querySelector(".smudge-blobs");


const pointer = { x:0, y:0};
const smoothPointer = { x: 0, y: 0};
let hasStarted = false;
let lastStamp = null;
let revealScale = 1;

function onPointMove(x, y){
  if(!hasStarted){
    pointer.x = smoothPointer.x = x;
    pointer.y = smoothPointer.y = y;
    hasStarted = true;
    stampSmudgeAt(x, y, 76 * revealScale);
    lastStamp = { x, y };
    return;
  }

  pointer.x = x;
  pointer.y = y;
}

function getLocalPoint(event) {
  const rect = content.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

content.addEventListener("mousemove", function (e) {
  const point = getLocalPoint(e);
  onPointMove(point.x, point.y);
});

content.addEventListener("touchstart", function (e) {
  const touch = e.touches[0];
  if (!touch) return;
  const point = getLocalPoint(touch);
  onPointMove(point.x, point.y);
}, { passive: true });

content.addEventListener("touchmove", function (e) {
  const touch = e.touches[0];
  if (!touch) return;
  const point = getLocalPoint(touch);
  onPointMove(point.x, point.y);
}, { passive: true });

function matchSVGToViewport(){
  const rect = content.getBoundingClientRect();
  revealScale = Math.min(1, rect.width / 770);
  smudgeSvg.style.width = rect.width + "px";
  smudgeSvg.style.height = rect.height + "px";
  smudgeSvg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);

}

matchSVGToViewport();
window.addEventListener("resize", matchSVGToViewport);

function stampSmudgeAt(x, y, radius) {
  const circle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle",
  );

  circle.setAttribute("cx", x);
  circle.setAttribute("cy", y);
  circle.setAttribute("r", radius * 0.15);
  circle.setAttribute("fill", "#fff");

  blobs.appendChild(circle);

  const blob = { radius: radius * 0.15 };
  const melt = gsap.timeline({
    onUpdate() {
      circle.setAttribute("r", Math.max(0, blob.radius));
    },
    onComplete() {
      circle.remove();
    },
  });

  melt
    .to(blob, {
      radius: radius * 1.08,
      duration: 0.35,
      ease: "power2.out",
    })
    .to(blob, {
      radius: radius * 1.3,
      duration: 0.4,
      ease: "power1.out",
    })
    .to({}, { duration: 1.1 })
    .to(blob, {
      radius: 0,
      duration: 1.25,
      ease: "power2.in",
    });
}

function update() {
  if (hasStarted) {
    smoothPointer.x += (pointer.x - smoothPointer.x) * config.smoothing;
    smoothPointer.y += (pointer.y - smoothPointer.y) * config.smoothing;

    const speed = Math.hypot(
      pointer.x - smoothPointer.x,
      pointer.y - smoothPointer.y,
    );

    if (speed > config.movementsThreshold) {
      const stampDistance = lastStamp
        ? Math.hypot(
            smoothPointer.x - lastStamp.x,
            smoothPointer.y - lastStamp.y,
          )
        : Infinity;

      if (stampDistance >= 16 * revealScale) {
        stampSmudgeAt(
          smoothPointer.x,
          smoothPointer.y,
          Math.max(
            64 * revealScale,
            Math.min(88 * revealScale, (64 + speed * config.sizeFromSpeed) * revealScale),
          ),
        );
        lastStamp = {
          x: smoothPointer.x,
          y: smoothPointer.y,
        };
      }
    }
  }

  requestAnimationFrame(update);
}

requestAnimationFrame(update);
