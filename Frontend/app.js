// Menú lateral
const menuItems = document.querySelectorAll('.menu-item');
const sections = document.querySelectorAll('.section');
menuItems.forEach(item => {
    item.addEventListener('click', () => {
        sections.forEach(sec => sec.classList.remove('active'));
        document.getElementById(item.dataset.section).classList.add('active');
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        if (item.dataset.section !== 'dashboard') {
            showTickets(item.textContent.trim());
            showExpiredTickets(item.textContent.trim()); // Mostrar vencidos al cambiar sección
        }
        if (item.dataset.section === 'callbacks') showCallbacks();
        updateDashboard();
    });
});

// LocalStorage
let tickets = JSON.parse(localStorage.getItem('tickets')) || [];
let callbacks = JSON.parse(localStorage.getItem('callbacks')) || [];

// Mostrar/ocultar campo de alerta basado en tipo
document.getElementById('ticket-tipo').addEventListener('change', () => {
    const tipo = document.getElementById('ticket-tipo').value;
    const alertaField = document.getElementById('alerta-field');
    if (tipo === 'Tigo Chat' || tipo === 'Tigo Chat (Apps Premium)' || tipo === 'Tigo Agile') {
        alertaField.style.display = 'block';
    } else {
        alertaField.style.display = 'none';
    }
});

// Crear Ticket Modal
document.getElementById('create-ticket-btn').addEventListener('click', () => document.getElementById('ticket-modal').style.display = 'flex');
document.getElementById('ticket-form').addEventListener('submit', e => {
    e.preventDefault();
    const tipo = document.getElementById('ticket-tipo').value;
    const alerta = (tipo === 'Tigo Chat' || tipo === 'Tigo Chat (Apps Premium)' || tipo === 'Tigo Agile') ? document.getElementById('ticket-alerta').value : '';
    const newTicket = {
        id: Date.now(),
        usuario: document.getElementById('ticket-usuario').value,
        tipo: tipo,
        codigo: document.getElementById('ticket-codigo').value,
        problema: document.getElementById('ticket-problema').value,
        celular: document.getElementById('ticket-celular').value,
        estado: 'Pendiente',
        observacion: '',
        fecha: new Date().toLocaleString(),
        alerta: alerta
    };
    tickets.push(newTicket);
    localStorage.setItem('tickets', JSON.stringify(tickets));
    closeModal('ticket-modal');
    const displayTipo = tipo === 'Tigo Chat (Apps Premium)' ? 'Tigo Chat' : tipo;
    showTickets(displayTipo);
    showExpiredTickets(displayTipo); // Actualizar vencidos
    updateDashboard();
    document.getElementById('ticket-form').reset();
    document.getElementById('alerta-field').style.display = 'none';
});

// Crear Callback Modal
document.getElementById('create-callback-btn')?.addEventListener('click', () => document.getElementById('callback-modal').style.display = 'flex');
document.getElementById('callback-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const newCb = {
        id: Date.now(),
        cliente: document.getElementById('callback-cliente').value,
        codigo: document.getElementById('callback-codigo').value,
        telefono: document.getElementById('callback-telefono').value,
        motivo: document.getElementById('callback-motivo').value,
        ticket: document.getElementById('callback-ticket').value,
        fecha: document.getElementById('callback-fecha').value,
        estado: 'Pendiente'
    };
    callbacks.push(newCb);
    localStorage.setItem('callbacks', JSON.stringify(callbacks));
    closeModal('callback-modal');
    showCallbacks();
    showExpiredTickets('Callbacks'); // Actualizar vencidos para callbacks
    document.getElementById('callback-form').reset();
});

// Cerrar modales
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

// Mostrar tickets
function showTickets(tipo) {
    let filteredTickets = tickets.filter(t => t.tipo === tipo);
    if (tipo === 'Tigo Chat') {
        filteredTickets = tickets.filter(t => t.tipo === 'Tigo Chat' || t.tipo === 'Tigo Chat (Apps Premium)');
    }
    let sectionId = tipo.replace(/\s/g, '-').toLowerCase();
    if (tipo === 'Tigo Chat (Apps Premium)') sectionId = 'tigo-chat';
    const table = document.querySelector(`#${sectionId} table.tickets-section tbody`);
    if (!table) return;
    table.innerHTML = '';
    filteredTickets.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.problema}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta || '-'}</td>
                        <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                            <button onclick="changeState(${t.id},'Observado')">Observado</button>
                            <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                        <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
        table.appendChild(tr);
    });
}

// Mostrar tickets vencidos
function showExpiredTickets(tipo) {
    const now = new Date();
    let expiredTickets = [];
    if (tipo === 'Callbacks') {
        // Para callbacks, vencidos por fecha programada
        expiredTickets = callbacks.filter(c => new Date(c.fecha) < now);
        const table = document.querySelector('#callbacks table.expired-section tbody');
        if (!table) return;
        table.innerHTML = '';
        expiredTickets.forEach(c => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${c.cliente}</td><td>${c.codigo}</td><td>${c.telefono}</td><td>${c.motivo}</td><td>${c.ticket}</td><td>${c.fecha}</td><td>${c.estado}</td>`;
            table.appendChild(tr);
        });
    } else {
        // Para tickets, vencidos por alerta
        let filteredTickets = tickets.filter(t => t.tipo === tipo && t.alerta && new Date(t.alerta) < now);
        if (tipo === 'Tigo Chat') {
            filteredTickets = tickets.filter(t => (t.tipo === 'Tigo Chat' || t.tipo === 'Tigo Chat (Apps Premium)') && t.alerta && new Date(t.alerta) < now);
        }
        let sectionId = tipo.replace(/\s/g, '-').toLowerCase();
        if (tipo === 'Tigo Chat (Apps Premium)') sectionId = 'tigo-chat';
        const table = document.querySelector(`#${sectionId} table.expired-section tbody`);
        if (!table) return;
        table.innerHTML = '';
        filteredTickets.forEach(t => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.problema}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta}</td>
                            <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                                <button onclick="changeState(${t.id},'Observado')">Observado</button>
                                <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                            <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
            table.appendChild(tr);
        });
    }
}

// Cambiar estado
function changeState(id, estado) {
    const obs = prompt('Ingrese observación:');
    tickets = tickets.map(t => t.id === id ? { ...t, estado, observacion: obs } : t);
    localStorage.setItem('tickets', JSON.stringify(tickets));
    const ticket = tickets.find(t => t.id === id);
    const displayTipo = ticket.tipo === 'Tigo Chat (Apps Premium)' ? 'Tigo Chat' : ticket.tipo;
    showTickets(displayTipo);
    showExpiredTickets(displayTipo); // Actualizar vencidos
    updateDashboard();
}

// Eliminar ticket
function deleteTicket(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este ticket?')) {
        tickets = tickets.filter(t => t.id !== id);
        localStorage.setItem('tickets', JSON.stringify(tickets));
        const activeSection = document.querySelector('.section.active');
        if (activeSection.id === 'dashboard') {
            updateDashboard();
        } else {
            const tipo = activeSection.querySelector('h1').textContent.trim();
            showTickets(tipo);
            showExpiredTickets(tipo); // Actualizar vencidos
        }
    }
}

// Mostrar dashboard
function updateDashboard() {
    const today = new Date().toLocaleDateString();
    const tDay = tickets.filter(t => t.fecha.includes(today));
    document.getElementById('total-tickets').textContent = tDay.length;
    document.getElementById('pending-tickets').textContent = tDay.filter(t => t.estado === 'Pendiente').length;
    document.getElementById('observed-tickets').textContent = tDay.filter(t => t.estado === 'Observado').length;
    document.getElementById('resolved-tickets').textContent = tDay.filter(t => t.estado === 'Resuelto').length;
    const tbody = document.querySelector('#tickets-table tbody');
    tbody.innerHTML = '';
    tDay.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.tipo}</td><td>${t.codigo}</td><td>${t.celular}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta || '-'}</td>
                        <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                            <button onclick="changeState(${t.id},'Observado')">Observado</button>
                            <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                        <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
        tbody.appendChild(tr);
    });
}

// Mostrar callbacks
function showCallbacks() {
    const tbody = document.querySelector('#callbacks-table tbody');
    tbody.innerHTML = '';
    callbacks.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${c.cliente}</td><td>${c.codigo}</td><td>${c.telefono}</td><td>${c.motivo}</td><td>${c.ticket}</td><td>${c.fecha}</td><td>${c.estado}</td>`;
        tbody.appendChild(tr);
    });
}

// Filtros dashboard
document.getElementById('apply-filters').addEventListener('click', () => {
    const user = document.getElementById('filter-user').value.toLowerCase();
    const type = document.getElementById('filter-type').value.toLowerCase();
    const code = document.getElementById('filter-code').value.toLowerCase();
    const phone = document.getElementById('filter-phone').value.toLowerCase();
    const tbody = document.querySelector('#tickets-table tbody');
    tbody.innerHTML = '';
    tickets.filter(t => {
        const today = new Date().toLocaleDateString();
        return t.fecha.includes(today) &&
               (user ? t.usuario.toLowerCase().includes(user) : true) &&
               (type ? t.tipo.toLowerCase().includes(type) : true) &&
               (code ? t.codigo.toLowerCase().includes(code) : true) &&
               (phone ? t.celular.toLowerCase().includes(phone) : true);
    }).forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.tipo}</td><td>${t.codigo}</td><td>${t.celular}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta || '-'}</td>
                        <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                            <button onclick="changeState(${t.id},'Observado')">Observado</button>
                            <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                        <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
        tbody.appendChild(tr);
    });
});

// Limpiar filtros dashboard
document.getElementById('clear-filters').addEventListener('click', () => {
    document.getElementById('filter-user').value = '';
    document.getElementById('filter-type').value = '';
    document.getElementById('filter-code').value = '';
    document.getElementById('filter-phone').value = '';
    updateDashboard();
});

// Filtros Tigo Chat
document.getElementById('apply-tigo-chat-filters').addEventListener('click', () => {
    const status = document.getElementById('filter-tigo-chat-status').value;
    const date = document.getElementById('filter-tigo-chat-date').value;
    const tbody = document.querySelector('#tigo-chat table.tickets-section tbody');
    tbody.innerHTML = '';
    let filtered = tickets.filter(t => t.tipo === 'Tigo Chat' || t.tipo === 'Tigo Chat (Apps Premium)');
    if (status) filtered = filtered.filter(t => t.estado === status);
    if (date) filtered = filtered.filter(t => t.fecha.includes(date));
    filtered.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.problema}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta || '-'}</td>
                        <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                            <button onclick="changeState(${t.id},'Observado')">Observado</button>
                            <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                        <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
        tbody.appendChild(tr);
    });
});

// Limpiar filtros Tigo Chat
document.getElementById('clear-tigo-chat-filters').addEventListener('click', () => {
    document.getElementById('filter-tigo-chat-status').value = '';
    document.getElementById('filter-tigo-chat-date').value = '';
    showTickets('Tigo Chat');
});

// Filtros Tigo Agile
document.getElementById('apply-tigo-agile-filters').addEventListener('click', () => {
    const status = document.getElementById('filter-tigo-agile-status').value;
    const date = document.getElementById('filter-tigo-agile-date').value;
    const tbody = document.querySelector('#tigo-agile table.tickets-section tbody');
    tbody.innerHTML = '';
    let filtered = tickets.filter(t => t.tipo === 'Tigo Agile');
    if (status) filtered = filtered.filter(t => t.estado === status);
    if (date) filtered = filtered.filter(t => t.fecha.includes(date));
    filtered.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.problema}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta || '-'}</td>
                        <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                            <button onclick="changeState(${t.id},'Observado')">Observado</button>
                            <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                        <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
        tbody.appendChild(tr);
    });
});

// Limpiar filtros Tigo Agile
document.getElementById('clear-tigo-agile-filters').addEventListener('click', () => {
    document.getElementById('filter-tigo-agile-status').value = '';
    document.getElementById('filter-tigo-agile-date').value = '';
    showTickets('Tigo Agile');
});

// Filtros Amsys
document.getElementById('apply-amsys-filters').addEventListener('click', () => {
    const status = document.getElementById('filter-amsys-status').value;
    const date = document.getElementById('filter-amsys-date').value;
    const tbody = document.querySelector('#amsys table.tickets-section tbody');
    tbody.innerHTML = '';
    let filtered = tickets.filter(t => t.tipo === 'Orden Técnica');
    if (status) filtered = filtered.filter(t => t.estado === status);
    if (date) filtered = filtered.filter(t => t.fecha.includes(date));
    filtered.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${t.id}</td><td>${t.usuario}</td><td>${t.problema}</td><td>${t.estado}</td><td>${t.observacion}</td><td>${t.fecha}</td><td>${t.alerta || '-'}</td>
                        <td><button onclick="changeState(${t.id},'Pendiente')">Pendiente</button>
                            <button onclick="changeState(${t.id},'Observado')">Observado</button>
                            <button onclick="changeState(${t.id},'Resuelto')">Resuelto</button></td>
                        <td><button onclick="deleteTicket(${t.id})" class="delete-btn">Eliminar</button></td>`;
        tbody.appendChild(tr);
    });
});

//