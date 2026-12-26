(() => {
    const galleries = {
        tessera: [
            ['macros', 'History & macros', 'Branch from an earlier result, save a sequence of edits and replay it on another image.'],
            ['material-maps', 'Material maps', 'Generate height, normal and ambient occlusion maps from a texture. Paint corrections and check the lighting in the same workspace.'],
            ['mural-pixel', 'Pixel grid repair', 'Align uneven blocks to a common grid so each cell becomes one editable pixel.']
        ],
        sonar: [
            ['demo-home', 'Listen now', 'Pick up a recent playlist or browse album collections in the browser demo.'],
            ['demo-results', 'Search', 'Look up an artist and filter the results by track, album or playlist.'],
            ['demo-playlist', 'Evening Drive', 'Open a playlist to start listening, sort the tracks or edit the list.'],
            ['demo-library', 'Library', 'Group albums and playlists in folders. Changes in the demo stay in this browser.']
        ],
        btw: [
            ['video', 'A walk through three biomes', 'Explore the plains, forest and mountains in 15 seconds of gameplay. Unreal Engine streams in terrain as the character moves.'],
            ['plains', 'Golden plains', 'Seeds drift over the grass as the foreground moves past the distant treeline.'],
            ['forest', 'Forest', 'Leaves blow through layers of pixel art that scroll at different speeds.'],
            ['mountains', 'Mountains', 'Ice particles replace the falling leaves as the trees give way to mountain ridges.']
        ],
        sidequest: [
            ['four-games', 'Game library', 'Choose a game and track achievements by hand. Keep separate playthroughs, save checkpoints and export progress from your browser.'],
            ['map', 'Deus Ex · TF29 Headquarters', 'Separate the floors of the 3D map to see how the headquarters fits together.'],
            ['witcher-3', 'The Witcher 3 · White Orchard', 'Check which choices and collectibles matter before leaving the region.'],
            ['ac-valhalla', 'Assassin’s Creed Valhalla · Norway', 'Follow the route by region and mark individual objectives as you go.'],
            ['frostpunk', 'Frostpunk · A New Home', 'Plan the opening days of the city and check requirements for scenario achievements.']
        ],
        kvasir: [
            ['contrast', 'One queue for Discord and Windows', 'Search a playlist by track or artist. Drag a song into the shared queue, then move it up or down to change what plays next.'],
            ['light', 'Playlists & history', 'Drag tracks from the queue or listening history into a playlist. Each server tab remembers its own search.']
        ]
    };
    const embedded = window.parent !== window && new URLSearchParams(location.search).get('embedded') === '1';
    const list = document.querySelector('.project-list');
    const projects = [...list.querySelectorAll('.project')];
    const preview = document.querySelector('.project-preview');
    const gallery = document.querySelector('.gallery');
    const media = gallery.querySelector('.gallery-media');
    const scenes = projects.map(project => {
        const scene = project.querySelector('.poster').cloneNode(true);
        scene.dataset.image = project.dataset.project;
        preview.querySelector('.preview-art').append(scene);
        return scene;
    });
    let selected;
    let slide;

    function clearMedia()
    {
        media.querySelector('video')?.pause();
        media.replaceChildren();
    }

    function displaySlide(index)
    {
        const slides = galleries[selected];
        slide = (index + slides.length) % slides.length;
        const [file, title, caption] = slides[slide];
        clearMedia();
        if (file === 'video')
        {
            const video = document.createElement('video');
            video.controls = true;
            video.playsInline = true;
            video.preload = 'none';
            video.poster = 'assets/work/optimized/btw/cover.webp';
            video.src = 'assets/work/btw/biome-walk.mp4';
            video.setAttribute('aria-label', title);
            media.append(video);
        }
        else
        {
            const image = new Image();
            image.alt = title;
            image.src = file === 'map' ? 'assets/work/sidequest/map.jpg' : `assets/work/optimized/${selected}/${file}.webp`;
            const link = document.createElement('a');
            link.href = image.src;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.setAttribute('aria-label', 'Open full-size image in a new tab — ' + title);
            link.append(image);
            media.append(link);
        }
        gallery.querySelector('h3').textContent = title;
        gallery.querySelector('p').textContent = caption;
        gallery.querySelector('.counter').textContent = `${slide + 1} / ${slides.length}`;
    }

    function openGallery(event)
    {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        hide();
        const project = event.currentTarget.closest('.project');
        selected = project.dataset.project;
        gallery.dataset.project = selected;
        gallery.querySelector('h2').textContent = project.querySelector('h2').textContent;
        displaySlide(0);
        gallery.showModal();
        if (event.currentTarget.hasAttribute('data-gameplay'))
            media.querySelector('video').play().catch(() => { /* Native controls remain available. */ });
    }

    gallery.querySelector('.close-gallery').addEventListener('click', () => gallery.close());
    gallery.addEventListener('click', event => {
        if (event.target === gallery) gallery.close();
    });
    gallery.addEventListener('close', () => {
        if (!gallery.open) clearMedia();
    });
    for (const button of gallery.querySelectorAll('[data-step]'))
        button.addEventListener('click', () => displaySlide(slide + Number(button.dataset.step)));
    gallery.addEventListener('keydown', event => {
        if (event.target.tagName === 'VIDEO' || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
        {
            event.preventDefault();
            displaySlide(slide + (event.key === 'ArrowLeft' ? -1 : 1));
        }
    });
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 651px)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let active = null;
    let frame = 0;
    let previous = 0;
    let current = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };

    function position(x, y)
    {
        const width = preview.offsetWidth;
        const height = preview.offsetHeight;
        target.x = Math.max(16, Math.min(innerWidth - width - 22, Math.max(innerWidth * .56, x + 32)));
        target.y = Math.max(18, Math.min(innerHeight - height - 20, y - height * .82));
        if (reduce.matches) current = { ...target };
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw(time)
    {
        frame = 0;
        if (!active || !fine.matches || document.hidden) return;
        const dt = previous ? Math.min(time - previous, 50) : 16;
        previous = time;
        const ease = reduce.matches ? 1 : 1 - Math.exp(-dt / 65);
        current.x += (target.x - current.x) * ease;
        current.y += (target.y - current.y) * ease;
        preview.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;
        if (Math.abs(current.x - target.x) + Math.abs(current.y - target.y) > .15)
            frame = requestAnimationFrame(draw);
        else previous = 0;
    }

    function show(project, x, y)
    {
        if (!fine.matches || gallery.open) return;
        const entering = !active;
        if (active !== project)
        {
            active?.classList.remove('active');
            active = project;
            project.classList.add('active');
            scenes.forEach(scene => scene.classList.toggle('active', scene.dataset.image === project.dataset.project));
            preview.dataset.project = project.dataset.project;
        }
        position(x, y);
        if (entering)
        {
            current = { ...target };
            preview.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
        }
        list.classList.add('is-exploring');
        preview.classList.add('visible');
    }

    function hide()
    {
        active?.classList.remove('active');
        scenes.forEach(scene => scene.classList.remove('active'));
        active = null;
        list.classList.remove('is-exploring');
        preview.classList.remove('visible');
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
    }

    if (embedded)
    {
        document.querySelector('.work-home').addEventListener('click', event => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault(); hide();
            window.parent.postMessage({ type: 'personal-work-navigation', target: 'home' }, location.origin);
        });
        window.addEventListener('message', event => {
            if (event.source !== window.parent || event.origin !== location.origin) return;
            if (event.data?.type === 'personal-work-visibility' && !event.data.visible)
            {
                gallery.close(); hide(); window.dispatchEvent(new Event('personal-cursor-reset'));
            }
        });
    }
    projects.forEach(project => {
        for (const trigger of project.querySelectorAll('.preview-link, [data-gameplay]'))
        {
            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.addEventListener('click', openGallery);
        }
        project.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse') show(project, event.clientX, event.clientY);
        });
        project.addEventListener('pointermove', event => {
            if (event.pointerType === 'mouse') show(project, event.clientX, event.clientY);
        }, { passive: true });
        project.addEventListener('focusin', event => {
            if (!event.target.matches(':focus-visible')) return;
            const rect = project.getBoundingClientRect();
            show(project, innerWidth * .6, rect.top + rect.height / 2);
        });
    });
    list.addEventListener('pointerleave', () => {
        const focused = projects.find(project => project.querySelector(':focus-visible'));
        if (!focused) hide();
    });
    list.addEventListener('focusout', event => {
        if (!list.contains(event.relatedTarget)) hide();
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
    window.addEventListener('blur', hide);
    window.addEventListener('resize', hide);
    window.addEventListener('scroll', () => {
        if (active?.querySelector(':focus-visible'))
        {
            const rect = active.getBoundingClientRect();
            position(innerWidth * .6, rect.top + rect.height / 2);
        }
        else hide();
    }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
    fine.addEventListener('change', hide);
    reduce.addEventListener('change', hide);
})();
