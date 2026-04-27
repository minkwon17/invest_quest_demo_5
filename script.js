/**
 * INVEST QUEST — script.js
 * 기능: 스무스 스크롤, 섹션 등장 애니메이션 (Intersection Observer)
 */

// ── 1. "앱 데모 보기" 버튼 → 데모 섹션으로 스무스 스크롤 ──
document.addEventListener('DOMContentLoaded', () => {

  const demoBtn = document.getElementById('demo-btn');
  if (demoBtn) {
    demoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('demo');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // 헤더 내 모든 앵커도 스무스 스크롤 적용
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── 2. Intersection Observer: 섹션 등장 효과 ──
  const revealEls = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // 한 번 등장 후 재관찰 불필요
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,    // 요소의 12%가 보이면 트리거
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => observer.observe(el));

  // ── 3. 헤더 스크롤 시 그림자 강조 ──
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
    } else {
      header.style.boxShadow = 'none';
    }
  }, { passive: true });

});


// ── 4. 기능 카드별 이미지 팝업 ──
// 파일명 규칙: pictures/기능명_1.png, 기능명_2.png ...
// 예: pictures/메인 화면_1.png ~ pictures/메인 화면_5.png
// data-max 값까지 순서대로 확인하며, 존재하는 이미지만 자동으로 갤러리에 포함합니다.
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('imageModal');
  const modalTitle = document.getElementById('imageModalTitle');
  const modalImage = document.getElementById('featurePreviewImage');
  const closeBtn = document.getElementById('imageModalClose');
  const prevBtn = document.getElementById('imagePrevBtn');
  const nextBtn = document.getElementById('imageNextBtn');
  const counter = document.getElementById('imageModalCounter');
  const guide = modal ? modal.querySelector('.image-modal__guide') : null;

  if (!modal || !modalTitle || !modalImage || !prevBtn || !nextBtn || !counter) return;

  let galleryImages = [];
  let currentIndex = 0;

  const imageExists = (src) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = encodeURI(src);
    });
  };

  const buildExistingImageList = async (baseName, maxCount) => {
    const list = [];
    for (let i = 1; i <= maxCount; i += 1) {
      const src = `pictures/${baseName}_${i}.png`;
      const exists = await imageExists(src);
      if (exists) list.push(src);
    }
    return list;
  };

  const updateImage = () => {
    if (!galleryImages.length) {
      modalImage.removeAttribute('src');
      modalImage.alt = '이미지를 찾을 수 없습니다';
      counter.textContent = '0 / 0';
      if (guide) {
        guide.textContent = '이미지를 찾을 수 없습니다. pictures 폴더와 파일명을 확인해주세요. 예: pictures/메인 화면_1.png';
      }
      prevBtn.style.visibility = 'hidden';
      nextBtn.style.visibility = 'hidden';
      return;
    }

    modalImage.src = encodeURI(galleryImages[currentIndex]);
    modalImage.alt = `${modalTitle.textContent} ${currentIndex + 1}`;
    counter.textContent = `${currentIndex + 1} / ${galleryImages.length}`;

    if (guide) {
      guide.textContent = '좌우 화살표 또는 키보드 방향키로 이미지를 넘겨볼 수 있습니다.';
    }

    const isSingle = galleryImages.length <= 1;
    prevBtn.style.visibility = isSingle ? 'hidden' : 'visible';
    nextBtn.style.visibility = isSingle ? 'hidden' : 'visible';
  };

  const openModal = async (title, baseName, maxCount) => {
    modalTitle.textContent = title;
    currentIndex = 0;
    galleryImages = [];

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    modalImage.removeAttribute('src');
    counter.textContent = '불러오는 중...';
    if (guide) guide.textContent = '이미지를 불러오는 중입니다.';
    prevBtn.style.visibility = 'hidden';
    nextBtn.style.visibility = 'hidden';

    galleryImages = await buildExistingImageList(baseName, maxCount);
    updateImage();
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    modalImage.removeAttribute('src');
    galleryImages = [];
    currentIndex = 0;
  };

  document.querySelectorAll('.feature-card__video-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.feature-card');
      if (!card) return;

      const baseName = card.dataset.gallery || '';
      const maxCount = Number(card.dataset.max || '10');
      const title = card.dataset.title || '기능 화면 미리보기';

      openModal(title, baseName, maxCount);
    });
  });

  prevBtn.addEventListener('click', () => {
    if (!galleryImages.length) return;
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    updateImage();
  });

  nextBtn.addEventListener('click', () => {
    if (!galleryImages.length) return;
    currentIndex = (currentIndex + 1) % galleryImages.length;
    updateImage();
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') prevBtn.click();
    if (e.key === 'ArrowRight') nextBtn.click();
  });
});
