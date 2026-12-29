const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const service = new URLSearchParams(location.search).get('service');
    if (['band', 'musician', 'dj', 'lighting'].includes(service)) {
        contactForm.elements.service.value = service;
    }
}
document.querySelectorAll('.logos img').forEach(img => {
    const hide = () => { img.style.visibility = 'hidden'; };
    img.addEventListener('error', hide);
    if (img.complete && !img.naturalWidth) hide();
});

if (contactForm) {
    const acts = new Map([
        ['katie-trio', 'the Katie Ferrara Trio'],
        ['acoustic-duo', 'Matt & Jasmine (acoustic duo)'],
        ['sophie', 'Sophie (vocals and guitar)'],
        ['percussion', 'the guitar and percussion duo'],
        ['instrumental', 'Matt Commerce (instrumental guitar)']
    ]);
    const act = acts.get(new URLSearchParams(location.search).get('act'));
    if (act && !contactForm.elements.message.value) {
        contactForm.elements.service.value = act === 'the Katie Ferrara Trio' ? 'trio' : 'musician';
        contactForm.elements.message.value = 'I’d like pricing and availability for ' + act + '. ';
    }
}

if (contactForm) {
    const eventType = new URLSearchParams(location.search).get('event');
    if (['corporate', 'wedding', 'private-party'].includes(eventType)) {
        contactForm.elements['event-type'].value = eventType;
    }
}
const findEvent = document.querySelector('#find');
if (findEvent) {
    const entries = Array.from(document.querySelectorAll('#history li'));
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const filterEvents = () => {
        const words = normalize(findEvent.value).split(' ');
        let count = 0;
        for (const row of entries) {
            const text = normalize(Array.from(row.children, cell => cell.textContent).join(' '));
            row.hidden = !words.every(word => text.includes(word));
            if (!row.hidden) count++;
        }
        document.querySelector('#count').textContent = count === 0 ? 'No matches. Try a shorter name or a different venue.' : count + (count === 1 ? ' event' : ' events');
    };
    findEvent.addEventListener('input', filterEvents);
    filterEvents();
}
