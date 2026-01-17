"use strict";

const LOCAL_STORAGE_KEY = "contactosAgenda";

// ChatGPT Flag para no duplicar listeners
let eventosActivados = false;

export function iniciarAgenda() {
    const datosGuardados = localStorage.getItem(LOCAL_STORAGE_KEY);

    const tablaContactos = document.getElementById("tablaContactos");
    const contenedorSinDatos = document.getElementById("contenedorSinDatos");

    if (datosGuardados === null) {
        tablaContactos.classList.add('hidden');
        contenedorSinDatos.classList.remove('hidden');

    } else {
        contenedorSinDatos.classList.add('hidden');
        tablaContactos.classList.remove('hidden');

        const contactos = JSON.parse(datosGuardados);
        pintarContactos(contactos);
    }

    activarEventos();
}

function pintarContactos(contactos) {
    const tbody = document.getElementById('listaContactos');
    tbody.innerHTML = ``;

    const filas = contactos.map((contacto) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${contacto.id}</td>
            <td>${contacto.nombre}</td>
            <td>${contacto.apellidos}</td>
            <td>${contacto.email}</td>
            <td>${contacto.telefono}</td>
            <td>${contacto.cumpleanos}</td>
            <td>${contacto.descripcion}</td>
            <td>
                <button class="btnEditar" data-id="${contacto.id}">Editar</button>
                <button class="btnBorrar" data-id="${contacto.id}">Borrar</button>
            </td>
        `;

        return tr;
    });

    //map devuelve un array, así que hay que recorrerlo para poder meterlo en fila.
    filas.forEach(fila => tbody.appendChild(fila));
}

//Para manejar los eventos
function activarEventos() {
    // ChatGPT: Evitar duplicar listeners si activarEventos se llama más de una vez
    if (eventosActivados) return;
    eventosActivados = true;

    const tbody = document.getElementById('listaContactos');

    tbody.addEventListener('click', (event) => {
        event.preventDefault();

        //Borrar
        if (event.target.classList.contains('btnBorrar')) {
            const id = event.target.dataset.id;
            borrarContacto(id);
        }

        //Editar
        if (event.target.classList.contains('btnEditar')) {
            const id = event.target.dataset.id;
            editarContacto(id);
        }
    });

    //Guardar
    const formulario = document.getElementById("formularioContactos");
    formulario.addEventListener("submit", manejarSubmitFormulario);

    //Cerrar formulario
    document.getElementById("btnCancelar").addEventListener("click", cerrarFormulario);

    //Añádir contactos
    document.getElementById("btnAddContact").addEventListener("click", () => {
        cerrarFormulario();
        document.getElementById("contenedorFormulario").classList.remove("hidden");

        const titulo = document.getElementById("tituloFormulario");
        if (titulo) titulo.textContent = "Añadir contacto";
    });

    // ChatGPT: Si tu HTML tiene un botón con id="btnAddFirst", también abrirá el formulario.
    const btnAddFirst = document.getElementById("btnAddFirst");
    if (btnAddFirst) {
        btnAddFirst.addEventListener("click", () => {
            cerrarFormulario();
            document.getElementById("contenedorFormulario").classList.remove("hidden");

            const titulo = document.getElementById("tituloFormulario");
            if (titulo) titulo.textContent = "Añadir contacto";
        });
    }
}

function manejarSubmitFormulario(event) {
    event.preventDefault();

    const idTexto = document.getElementById("idContacto").value.trim();

    if (idTexto !== "") {
        guardarContactoEditado(idTexto);
        return;
    }
    añadirContacto();
}

function borrarContacto(id) {

    const datosGuardados = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (datosGuardados === null) return;

    const contactos = JSON.parse(datosGuardados);

    const numeroId = Number(id);

    const contactosAcualizados = contactos.filter((contacto) => {
        return Number(contacto.id) !== numeroId;
    });

    localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(contactosAcualizados)
    );

    pintarContactos(contactosAcualizados);

    //Si era el último contacto, tengo que volver a activa el estado "sin datos"
    if (contactosAcualizados.length === 0) {
        const tablaContactos = document.getElementById('tablaContactos');
        const contenedorSinDatos = document.getElementById('contenedorSinDatos');
        tablaContactos.classList.add('hidden');
        contenedorSinDatos.classList.remove('hidden');
    }

}

function editarContacto(id) {
    const datosGuardados = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (datosGuardados === null) return;

    const contactos = JSON.parse(datosGuardados);
    const idNumero = Number(id);

    const contacto = contactos.find((contacto) => {
        return Number(contacto.id) === idNumero;
    });


    if (!contacto) return;

    document.getElementById('idContacto').value = contacto.id;
    document.getElementById('nombre').value = contacto.nombre ?? '';
    document.getElementById('apellidos').value = contacto.apellidos ?? '';
    document.getElementById('email').value = contacto.email ?? '';
    document.getElementById('telefono').value = contacto.telefono ?? '';
    document.getElementById('cumpleanos').value = contacto.cumpleanos ?? '';
    document.getElementById('descripcion').value = contacto.descripcion ?? '';

    const titulo = document.getElementById("tituloFormulario");
    if (titulo) titulo.textContent = "Editar contacto";

    document.getElementById('contenedorFormulario').classList.remove('hidden');
}

function guardarContactoEditado(id) {
    const datosGuardados = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (datosGuardados === null) return;

    const contactos = JSON.parse(datosGuardados);

    const idNumero = Number(id);
    const indice = contactos.findIndex((contacto) => {
        return contacto.id === idNumero;
    });

    if (indice === -1) return;

    const contactoActualizado = {
        id: idNumero,
        nombre: document.getElementById("nombre").value.trim(),
        apellidos: document.getElementById("apellidos").value.trim(),
        email: document.getElementById("email").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        cumpleanos: document.getElementById("cumpleanos").value,
        descripcion: document.getElementById("descripcion").value.trim()
    };

    contactos[indice] = contactoActualizado;

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(contactos));

    pintarContactos(contactos);
    cerrarFormulario();
}

function cerrarFormulario() {
    document.getElementById("formularioContactos").reset();
    document.getElementById("idContacto").value = "";
    document.getElementById("contenedorFormulario").classList.add("hidden");

    const titulo = document.getElementById("tituloFormulario");
    if (titulo) titulo.textContent = "Añadir contacto";
}

function añadirContacto() {
    const datosGuardados = localStorage.getItem(LOCAL_STORAGE_KEY);
    const contactos = datosGuardados ? JSON.parse(datosGuardados) : [];

    const nuevoId = contactos.length > 0
        ? Math.max(...contactos.map(c => c.id)) + 1
        : 1;

    const nuevoContacto = {
        id: nuevoId,
        nombre: document.getElementById("nombre").value.trim(),
        apellidos: document.getElementById("apellidos").value.trim(),
        email: document.getElementById("email").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        cumpleanos: document.getElementById("cumpleanos").value,
        descripcion: document.getElementById("descripcion").value.trim()
    };

    contactos.push(nuevoContacto);

    localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(contactos)
    );

    document.getElementById("tablaContactos").classList.remove("hidden");
    document.getElementById("contenedorSinDatos").classList.add("hidden");

    pintarContactos(contactos);
    cerrarFormulario();
}
