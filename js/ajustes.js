{
const corner = document.getElementById('corner'), box = document.createElement('div'), gear = document.createElement('button');
box.id = 'ajustes'; box.hidden = true;
box.append(...corner.children);
const del = [...document.querySelectorAll('button')].find(b => b.textContent === 'Desinstalar Stickerador');
if (del) { del.style.cssText = ''; box.append(del); }
gear.id = 'gear'; gear.type = 'button'; gear.textContent = '⚙️'; gear.ariaLabel = 'Ajustes';
gear.onclick = () => box.hidden = !box.hidden;
corner.append(gear, box);
addEventListener('pointerdown', e => { if (!corner.contains(e.target)) box.hidden = true; });
}
