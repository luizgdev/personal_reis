/**
 * Main JavaScript file for Personal Reis
 */



// --- Slider / Reviews ---



function initSlider() {
    let currentSlide = 0;
    const slides = document.querySelectorAll(".slide");
    const paginationDots = document.querySelectorAll(".pagination-dot");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    const carouselContainer = document.getElementById("carousel-container");

    if (slides.length === 0) return;

    function updateSlide(index) {
        slides.forEach((slide, i) => {
            if (i === index) {
                slide.classList.remove("opacity-0", "pointer-events-none");
                slide.classList.add("opacity-100");
                slide.setAttribute("aria-hidden", "false");
            } else {
                slide.classList.remove("opacity-100");
                slide.classList.add("opacity-0", "pointer-events-none");
                slide.setAttribute("aria-hidden", "true");
            }
        });

        paginationDots.forEach((dot, i) => {
            if (i === index) {
                dot.classList.remove("bg-white/20");
                dot.classList.add("bg-brand-primary");
            } else {
                dot.classList.remove("bg-brand-primary");
                dot.classList.add("bg-white/20");
            }
        });
    }

    function navigateSlide(direction) {
        currentSlide = (currentSlide + direction + slides.length) % slides.length;
        updateSlide(currentSlide);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => navigateSlide(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => navigateSlide(1));

    // Pagination click
    paginationDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            currentSlide = index;
            updateSlide(currentSlide);
        });
    });

    // Swipe functionality
    let startX = 0;
    let isDragging = false;

    function startDrag(e) {
        isDragging = true;
        startX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
    }

    function dragMove(e) {
        if (!isDragging) return;
        const currentX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
        const diff = currentX - startX;

        if (diff > 50) {
            isDragging = false;
            navigateSlide(-1); // Swipe right (prev)
        } else if (diff < -50) {
            isDragging = false;
            navigateSlide(1); // Swipe left (next)
        }
    }

    function endDrag() {
        isDragging = false;
    }

    if (carouselContainer) {
        carouselContainer.addEventListener("mousedown", startDrag);
        carouselContainer.addEventListener("mousemove", dragMove);
        carouselContainer.addEventListener("mouseup", endDrag);
        carouselContainer.addEventListener("mouseleave", endDrag);

        carouselContainer.addEventListener("touchstart", startDrag, { passive: true });
        carouselContainer.addEventListener("touchmove", dragMove, { passive: true });
        carouselContainer.addEventListener("touchend", endDrag);
    }

    // Initialize
    updateSlide(currentSlide);
}

// --- FAQ ---

function initFAQ() {
    const buttons = document.querySelectorAll('#perguntas button[aria-expanded]');

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const content = button.nextElementSibling;
            const icon = button.querySelector('.faq-icon');
            const isExpanded = button.getAttribute('aria-expanded') === 'true';

            // Close all other FAQs
            buttons.forEach(other => {
                if (other === button) return;
                const c = other.nextElementSibling;
                c.style.maxHeight = '0px';
                c.style.opacity = '0';
                other.setAttribute('aria-expanded', 'false');
                other.querySelector('.faq-icon').classList.remove('rotate-45');
            });

            // Toggle current
            if (isExpanded) {
                content.style.maxHeight = '0px';
                content.style.opacity = '0';
                button.setAttribute('aria-expanded', 'false');
                icon.classList.remove('rotate-45');
            } else {
                content.style.maxHeight = content.scrollHeight + 'px';
                content.style.opacity = '1';
                button.setAttribute('aria-expanded', 'true');
                icon.classList.add('rotate-45');
            }
        });
    });
}



// --- Video Facade ---
// O iframe do YouTube (~1 MB de JS) só é carregado quando o usuário clica no vídeo.

function initVideoFacade() {
    document.querySelectorAll('.js-video-facade').forEach(button => {
        button.addEventListener('click', () => {
            const videoId = button.dataset.videoId;
            const iframe = document.createElement('iframe');
            iframe.className = 'absolute top-0 left-0 w-full h-full';
            iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
            iframe.title = 'Vídeo de apresentação do Personal Reis';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            iframe.allowFullscreen = true;
            button.replaceChildren(iframe);
        }, { once: true });
    });
}



// Abre o WhatsApp com mensagem personalizada pelo plano clicado (data-plan),
// ou com a mensagem genérica nos CTAs fora da seção de preços.
function redirectToWhatsApp(plan) {
    const numero = '5561998605658';
    const mensagem = plan
        ? `Olá! Vim do site e quero começar no plano *${plan}*. Pode me passar os próximos passos?`
        : 'Olá, vim do site e gostaria de fechar minha montagem dos treinos!';

    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank');
}



// --- Reajuste de preços agendado ---
// A seção de preços declara o instante da virada em data-price-change-at
// (ISO com fuso -03:00, horário de Brasília). A partir desse instante:
//   - elementos com data-price-new passam a exibir o texto novo;
//   - elementos com data-price-notice (avisos do reajuste) são removidos.
// Se a página estiver aberta na hora da virada, a troca acontece na hora.
// Depois que o workflow agendado fixa os preços no HTML, esses atributos
// somem e esta função não faz nada.

function applyNewPrices() {
    document.querySelectorAll('[data-price-new]').forEach(el => {
        el.textContent = el.dataset.priceNew;
        el.removeAttribute('data-price-new');
    });
    document.querySelectorAll('[data-price-notice]').forEach(el => el.remove());
}

function initPriceSchedule() {
    const section = document.querySelector('[data-price-change-at]');
    if (!section) return;

    const changeAt = Date.parse(section.dataset.priceChangeAt);
    if (Number.isNaN(changeAt)) return;

    const msLeft = changeAt - Date.now();
    if (msLeft <= 0) {
        applyNewPrices();
    } else if (msLeft < 2147483647) {
        // setTimeout aceita no máximo ~24,8 dias
        setTimeout(applyNewPrices, msLeft);
    }
}



// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {

    initPriceSchedule();
    initSlider();
    initFAQ();
    initVideoFacade();

    // Initialize AOS
    AOS.init({
        duration: 800,
        once: true,
        offset: 100,
        easing: 'ease-out-cubic',
        disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });

    // Initialize WhatsApp buttons
    document.querySelectorAll('.js-whatsapp-join').forEach(btn => {
        btn.addEventListener('click', () => redirectToWhatsApp(btn.dataset.plan));
    });
});
