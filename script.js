function mostrar(id) {
  document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
  document.getElementById(id).classList.add("activa");
}

function agregarAlumno() {
  const div = document.createElement("div");
  div.className = "alumno";
  div.innerHTML = `
    <input placeholder="Nombre del alumno">
    <input placeholder="Matrícula">
  `;
  document.getElementById("alumnos").appendChild(div);
}

function guardar() {
  const alumnos = [];
  document.querySelectorAll("#alumnos .alumno").forEach(a => {
    const nombre = a.children[0].value;
    const matricula = a.children[1].value;
    if (nombre && matricula) {
      alumnos.push({ nombre, matricula });
    }
  });

  let lista = JSON.parse(localStorage.getItem("canalizaciones")) || [];

  alumnos.forEach(al => {
    lista.push({
      docente: docente.value,
      unidad: unidad.value,
      grupo: grupo.value,
      motivo: motivo.value,
      fecha: fecha.value,
      alumno: al.nombre,
      matricula: al.matricula,
      estatus: "Pendiente",
      retro: ""
    });
  });

  localStorage.setItem("canalizaciones", JSON.stringify(lista));
  cargarTabla();
  location.reload();
}

function cargarTabla() {
  const filtro = document.getElementById("filtroDocente")?.value.toLowerCase() || "";
  const cuerpo = document.querySelector("#tabla tbody");
  if (!cuerpo) return;

  cuerpo.innerHTML = "";
  const lista = JSON.parse(localStorage.getItem("canalizaciones")) || [];

  lista
    .filter(d => d.docente.toLowerCase().includes(filtro))
    .forEach((d, i) => {
      const fila = cuerpo.insertRow();
      fila.insertCell().innerText = d.docente;
      fila.insertCell().innerText = d.unidad;
      fila.insertCell().innerText = d.alumno;
      fila.insertCell().innerText = d.matricula;
      fila.insertCell().innerText = d.grupo;
      fila.insertCell().innerText = d.motivo;
      fila.insertCell().innerText = d.fecha;

      // ESTATUS
      const est = fila.insertCell();
      const sel = document.createElement("select");
      ["Pendiente","En proceso","Atendido"].forEach(op => {
        const o = document.createElement("option");
        o.text = op;
        o.selected = d.estatus === op;
        sel.add(o);
      });
      sel.onchange = () => {
        d.estatus = sel.value;
        guardarLocal(lista);
      };
      est.appendChild(sel);

      // RETROALIMENTACIÓN
      const retro = fila.insertCell();
      const txt = document.createElement("input");
      txt.value = d.retro;
      txt.onchange = () => {
        d.retro = txt.value;
        guardarLocal(lista);
      };
      retro.appendChild(txt);
    });
}

function guardarLocal(lista) {
  localStorage.setItem("canalizaciones", JSON.stringify(lista));
}

function exportarExcel() {
  let csv = "Docente,Unidad,Alumno,Matrícula,Grupo,Motivo,Fecha,Estatus,Retroalimentación\n";
  const lista = JSON.parse(localStorage.getItem("canalizaciones")) || [];

  lista.forEach(d => {
    csv += `"${d.docente}","${d.unidad}","${d.alumno}","${d.matricula}","${d.grupo}","${d.motivo}","${d.fecha}","${d.estatus}","${d.retro}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "canalizaciones.csv";
  link.click();
}

window.onload = cargarTabla;