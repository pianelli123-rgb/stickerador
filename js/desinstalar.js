{
const b = document.createElement('button');
b.type = 'button'; b.textContent = 'Desinstalar Stickerador';
b.style.cssText = 'margin-top:12px;font-size:.8rem';
b.onclick = () => window.open('https://desinstalar.local');
document.getElementById('side').append(b);
}
