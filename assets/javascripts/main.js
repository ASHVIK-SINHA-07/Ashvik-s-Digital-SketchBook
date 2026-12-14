// Start when the DOM is ready.

document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initScrollAnimations();
    initInteractions();
});


// Highlight the current page.

function normalizePathname(pathname) {
    let normalized = pathname;

    // Match folder URLs to index.html.
    if (normalized.endsWith("/")) {
        normalized = normalized + "index.html";
    }

    return normalized.replace(/\.html$/i, "");
}

function initNavigation() {
    const currentPage = normalizePathname(window.location.pathname);
    const navigationLinks = document.querySelectorAll("nav a[href]");

    for (const link of navigationLinks) {
        const destination = new URL(link.href);
        const isSameWebsite = destination.origin === window.location.origin;
        const isSamePage = normalizePathname(destination.pathname) === currentPage;

        if (isSameWebsite && isSamePage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        } else {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        }
    }
}


// Animate on scroll.

function initScrollAnimations() {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Respect reduced motion and browser support.
    if (motionPreference.matches) {
        return;
    }
    if (!("IntersectionObserver" in window)) {
        return;
    }
    if (!("animate" in Element.prototype)) {
        return;
    }

    const runningAnimations = new Set();
    const observer = new IntersectionObserver(animateVisibleElements, { threshold: 0.1 });

    function animateVisibleElements(entries) {
        let visibleIndex = 0;

        for (const entry of entries) {
            if (!entry.isIntersecting) {
                continue;
            }

            if (!motionPreference.matches) {
                // Stagger simultaneous reveals.
                const delay = Math.min(visibleIndex * 65, 195);
                const animation = entry.target.animate(
                    [
                        { opacity: 0.6, translate: "0 12px" },
                        { opacity: 1, translate: "0 0" }
                    ],
                    {
                        duration: 450,
                        delay: delay,
                        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                        fill: "backwards"
                    }
                );

                runningAnimations.add(animation);

                function removeFinishedAnimation() {
                    runningAnimations.delete(animation);
                }

                animation.onfinish = removeFinishedAnimation;
                animation.oncancel = removeFinishedAnimation;
            }

            // Animate each element once.
            observer.unobserve(entry.target);
            visibleIndex = visibleIndex + 1;
        }
    }

    const elementsToAnimate = document.querySelectorAll(
        "#hero-section > *, .page-hero > *, .featured-card, .skill-list, .log-link, .quick-link"
    );

    for (const element of elementsToAnimate) {
        observer.observe(element);
    }

    motionPreference.addEventListener("change", function (event) {
        if (event.matches) {
            observer.disconnect();

            for (const animation of runningAnimations) {
                animation.cancel();
            }

            runningAnimations.clear();
        }
    });
}


// contact email.

function initInteractions() {
    const form = document.querySelector('.contact-form form[action="#"]');

    if (!form) {
        return;
    }

    const nameInput = form.querySelector('[name="username"]');
    const emailInput = form.querySelector('[name="email"]');
    const messageInput = form.querySelector('[name="message"]');

    if (!nameInput || !emailInput || !messageInput) {
        return;
    }

    // Use inline, accessible validation when JS runs while keeping native validation as fallback.
    form.noValidate = true;

    const fields = [nameInput, emailInput, messageInput];
    const interacted = new WeakSet();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const feedback = document.createElement("p");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    form.append(feedback);

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.className = "visually-hidden";
    document.body.append(announcer);

    let announceTimer;
    let announcedField;

    for (const field of fields) {
        field.setAttribute("aria-invalid", "false");
    }

    form.addEventListener("submit", prepareEmail);
    form.addEventListener("input", handleInput);
    form.addEventListener("blur", handleBlur, true);
    form.addEventListener("reset", handleReset);

    function applyCustomValidity(field) {
        if (field === nameInput || field === messageInput) {
            const trimmed = field.value.trim();

            // Reject whitespace-only entries while preserving other constraints like minlength.
            if (field.value.length > 0 && trimmed === "") {
                field.setCustomValidity("Please enter more than spaces.");
            } else {
                field.setCustomValidity("");
            }
        }
    }

    function linkError(field, shown) {
        const errorId = field.dataset.error;

        if (!errorId) {
            return;
        }

        const errorEl = document.getElementById(errorId);

        if (errorEl) {
            errorEl.textContent = shown ? field.validationMessage : "";
            errorEl.classList.toggle("is-visible", shown);
        }

        const ids = (field.getAttribute("aria-describedby") || "")
            .split(/\s+/)
            .filter((id) => id && id !== errorId);

        if (shown) {
            ids.push(errorId);
        }

        if (ids.length > 0) {
            field.setAttribute("aria-describedby", ids.join(" "));
        } else {
            field.removeAttribute("aria-describedby");
        }
    }

    function announceError(field) {
        const errorId = field.dataset.error;
        const errorEl = errorId ? document.getElementById(errorId) : null;

        if (!errorEl || !errorEl.textContent) {
            return;
        }

        const labelText = field.labels && field.labels[0] ? field.labels[0].textContent.trim() + ": " : "";
        clearTimeout(announceTimer);
        announcer.textContent = "";
        announcedField = field;

        // Delay briefly so the announcement doesn't collide with focus moving to the next field.
        announceTimer = setTimeout(function () {
            announcer.textContent = labelText + errorEl.textContent;
        }, 500);
    }

    function syncFieldState(field, options) {
        const announce = options && options.announce;
        const forceShow = options && options.forceShow;

        applyCustomValidity(field);

        const isInvalid = forceShow ? !field.validity.valid : field.matches(":user-invalid") || (flagged.has(field) && !field.validity.valid);

        if (isInvalid) {
            field.setAttribute("aria-invalid", "true");
            field.classList.add("user-invalid-fallback");
            linkError(field, true);
            flagged.add(field);

            if (announce && !announced.has(field)) {
                announceError(field);
                announced.add(field);
            }
        } else {
            field.setAttribute("aria-invalid", "false");
            field.classList.remove("user-invalid-fallback");
            linkError(field, false);
            flagged.delete(field);
            announced.delete(field);

            if (announcedField === field) {
                clearTimeout(announceTimer);
                announcer.textContent = "";
            }
        }
    }

    function handleBlur(event) {
        const field = event.target;

        if (!fields.includes(field)) {
            return;
        }

        syncFieldState(field, { announce: true, forceShow: interacted.has(field) && !field.validity.valid });
    }

    function handleInput(event) {
        const field = event.target;

        if (fields.includes(field)) {
            interacted.add(field);
            syncFieldState(field, { announce: false, forceShow: false });
        }

        feedback.replaceChildren();
    }

    function handleReset() {
        clearTimeout(announceTimer);
        announcer.textContent = "";
        feedback.replaceChildren();

        setTimeout(function () {
            for (const field of fields) {
                interacted.delete(field);
                flagged.delete(field);
                announced.delete(field);
                syncFieldState(field, { announce: false, forceShow: false });
            }
        }, 0);
    }

    function prepareEmail(event) {
        event.preventDefault();

        let firstInvalidField = null;

        for (const field of fields) {
            applyCustomValidity(field);

            if (!field.validity.valid) {
                announced.add(field);
                syncFieldState(field, { announce: false, forceShow: true });

                if (!firstInvalidField) {
                    firstInvalidField = field;
                }
            } else {
                syncFieldState(field, { announce: false, forceShow: false });
            }
        }

        if (firstInvalidField) {
            firstInvalidField.focus();
            return;
        }

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        // Encode the email draft.
        const subject = encodeURIComponent("Digital Desk — Message from " + name);
        const body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\n" + message);
        const emailLink = document.createElement("a");
        emailLink.href = "mailto:ashviksinha.dev@gmail.com?subject=" + subject + "&body=" + body;
        emailLink.textContent = "Open your email app to send this message.";

        feedback.replaceChildren("This form cannot send messages directly. ", emailLink);
    }
}
