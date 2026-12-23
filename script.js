// ========================================
// SRUSHTI ACHLERKAR — PORTFOLIO INTERACTIONS
// ========================================

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  const closeMenu = () => {
    if (!menuButton || !nav) return;

    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "☰";
  };

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.textContent = isOpen ? "×" : "☰";
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Automatic footer year
  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const selector = link.getAttribute("href");
      if (!selector || selector === "#") return;

      const target = document.querySelector(selector);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start"
        });
      }
    });
  });

  // Hero typing animation
  const typingElement = document.getElementById("typing-role");
  const roles = [
    "Embedded Systems & Software Developer",
    "Electronics & Telecommunication Engineering Student",
    "IoT & Electronics Explorer",
    "Digital Twin Explorer"
  ];

  if (typingElement) {
    typingElement.textContent = roles[0];

    if (!reducedMotion) {
      let roleIndex = 0;
      let characterIndex = roles[0].length;
      let deleting = true;

      const typeRole = () => {
        const role = roles[roleIndex];

        if (deleting) {
          characterIndex--;
          typingElement.textContent = role.slice(0, characterIndex);
          if (characterIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
          }
        } else {
          const nextRole = roles[roleIndex];
          characterIndex++;
          typingElement.textContent = nextRole.slice(0, characterIndex);
          if (characterIndex === nextRole.length) {
            deleting = true;
            window.setTimeout(typeRole, 1600);
            return;
          }
        }

        window.setTimeout(typeRole, deleting ? 40 : 75);
      };

      window.setTimeout(typeRole, 1600);
    }
  }

  // Scroll reveal
  const revealTargets = document.querySelectorAll(
    ".content-section, .project-card, .skill-card, " +
    ".achievement-card, .exploration-card, " +
    ".timeline-item, .interest-panel"
  );

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(element => element.classList.add("is-visible"));
  } else {
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    });

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach(element => revealObserver.observe(element));
  }

  // Scroll progress
  const progressBar = document.querySelector(".scroll-progress");
  const backToTop = document.querySelector(".back-to-top");
  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (backToTop) {
      backToTop.classList.toggle("visible", window.scrollY > 650);
    }

    scrollTicking = false;
  };

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });
  }

  // Desktop cursor glow
  const cursorGlow = document.querySelector(".cursor-glow");
  if (
    cursorGlow &&
    window.matchMedia("(pointer: fine)").matches &&
    !reducedMotion
  ) {
    window.addEventListener("pointermove", event => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
      cursorGlow.style.opacity = "1";
    }, { passive: true });

    document.documentElement.addEventListener("mouseleave", () => {
      cursorGlow.style.opacity = "0";
    });
  }

  // Activity statistics
  const statContainers = document.querySelectorAll(".activity-stats");

  const animateCount = element => {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target) || target < 0) return;

    if (reducedMotion) {
      element.textContent = String(target);
      return;
    }

    const duration = 1000;
    const startTime = performance.now();

    const updateCount = currentTime => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      element.textContent = String(Math.round(target * progress));
      if (progress < 1) {
        window.requestAnimationFrame(updateCount);
      }
    };

    window.requestAnimationFrame(updateCount);
  };

  if ("IntersectionObserver" in window) {
    const statsObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll("[data-count]")
            .forEach(animateCount);
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.45 });

    statContainers.forEach(stats => statsObserver.observe(stats));
  } else {
    document.querySelectorAll("[data-count]").forEach(animateCount);
  }

  // Live GitHub profile data
  const githubStats = document.getElementById("github-stats");
  const githubStatus = document.getElementById("github-status");
  const githubRepositories = document.getElementById("github-repositories");

  if (githubStats && githubStatus && githubRepositories) {
    const apiHeaders = { Accept: "application/vnd.github+json" };

    const fetchGithubResponse = async url => {
      const response = await fetch(url, { headers: apiHeaders });
      if (!response.ok) {
        throw new Error(`GitHub API returned ${response.status}.`);
      }
      return response;
    };

    const loadGithubProfile = async () => {
      try {
        const [profileResponse, firstRepositoriesResponse] = await Promise.all([
          fetchGithubResponse("https://api.github.com/users/srushtiA23"),
          fetchGithubResponse(
            "https://api.github.com/users/srushtiA23/repos?type=owner&sort=updated&per_page=100"
          )
        ]);
        const profile = await profileResponse.json();

        if (
          !Number.isInteger(profile.public_repos) ||
          !Number.isInteger(profile.followers)
        ) {
          throw new Error("GitHub returned incomplete profile statistics.");
        }

        const repositories = [];
        let pageResponse = firstRepositoriesResponse;

        while (pageResponse) {
          const pageRepositories = await pageResponse.json();
          if (!Array.isArray(pageRepositories)) {
            throw new Error("GitHub returned an invalid repository list.");
          }
          repositories.push(...pageRepositories);

          const linkHeader = pageResponse.headers.get("Link") || "";
          const nextPage = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
          pageResponse = nextPage
            ? await fetchGithubResponse(nextPage[1])
            : null;
        }

        const totalStars = repositories.reduce((total, repository) => {
          if (!Number.isInteger(repository.stargazers_count)) {
            throw new Error("GitHub returned an invalid repository star count.");
          }
          return total + repository.stargazers_count;
        }, 0);

        const numberFormat = new Intl.NumberFormat();
        githubStats.querySelector('[data-github-stat="repositories"]')
          .textContent = numberFormat.format(profile.public_repos);
        githubStats.querySelector('[data-github-stat="followers"]')
          .textContent = numberFormat.format(profile.followers);
        githubStats.querySelector('[data-github-stat="stars"]')
          .textContent = numberFormat.format(totalStars);
        githubStats.setAttribute("aria-busy", "false");

        const recentRepositories = repositories
          .filter(repository =>
            typeof repository.name === "string" &&
            typeof repository.html_url === "string" &&
            typeof repository.updated_at === "string"
          )
          .sort((first, second) =>
            Date.parse(second.updated_at) - Date.parse(first.updated_at)
          )
          .slice(0, 3);

        githubRepositories.replaceChildren();

        if (recentRepositories.length === 0) {
          const emptyMessage = document.createElement("p");
          emptyMessage.className = "github-repository-placeholder";
          emptyMessage.textContent = "No public repositories are listed yet.";
          githubRepositories.append(emptyMessage);
        } else {
          const repositoryCards = recentRepositories.map(repository => {
            const repositoryUrl = new URL(repository.html_url);
            if (repositoryUrl.origin !== "https://github.com") {
              throw new Error("GitHub returned an unexpected repository link.");
            }

            const updatedDate = new Date(repository.updated_at);
            if (Number.isNaN(updatedDate.getTime())) {
              throw new Error("GitHub returned an invalid repository update date.");
            }

            const card = document.createElement("article");
            card.className = "github-repository";

            const link = document.createElement("a");
            link.href = repositoryUrl.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = repository.name;

            const updated = document.createElement("time");
            updated.dateTime = repository.updated_at;
            updated.textContent = `Updated ${new Intl.DateTimeFormat(
              undefined,
              { month: "short", day: "numeric", year: "numeric" }
            ).format(updatedDate)}`;

            card.append(link, updated);
            return card;
          });

          githubRepositories.append(...repositoryCards);
        }

        const refreshedAt = new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
          timeStyle: "short"
        }).format(new Date());
        githubStatus.textContent = `Live data from GitHub · Updated ${refreshedAt}`;
      } catch (error) {
        console.error("Unable to load live GitHub profile data.", error);
        githubStats.setAttribute("aria-busy", "false");
        githubStatus.classList.add("is-error");
        githubStatus.textContent =
          "Live GitHub data is unavailable right now. Try again later or visit the profile for current details.";
        githubRepositories.replaceChildren();
        const errorMessage = document.createElement("p");
        errorMessage.className = "github-repository-placeholder";
        errorMessage.textContent =
          "Recent repositories could not be loaded.";
        githubRepositories.append(errorMessage);
      }
    };

    loadGithubProfile();
  }
});
