const API_RES = "https://www.themealdb.com/api/json/v1/1/filter.php?c=Beef";
const menuDiv = document.getElementById("menu-container");
const buscador = document.getElementById("buscador");
const contadorCarrito = document.getElementById("contadorCarrito");
const botonCarrito = document.getElementById("botonCarrito");

let productosOriginales = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Actualiza el contador del carrito en la UI
function actualizarContador() {
  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  contadorCarrito.textContent = totalItems;
}

// Renderiza los productos en pantalla
function renderizarProductos(listaProductos) {
  menuDiv.innerHTML = "";
  listaProductos.forEach(producto => {
    const div = document.createElement("div");
    div.className = "col-md-4 mb-4";
    div.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${producto.strMealThumb}" class="card-img-top" alt="${producto.strMeal}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${producto.strMeal}</h5>
          <p class="card-text">Un platillo delicioso para los amantes de la carne.</p>
          <button class="btn btn-primary mt-auto agregar-carrito" data-id="${producto.idMeal}" data-nombre="${producto.strMeal}">
            Agregar
          </button>
        </div>
      </div>`;
    menuDiv.appendChild(div);
  });

  // Añadir eventos a los botones "Agregar"
  document.querySelectorAll(".agregar-carrito").forEach(boton => {
    boton.addEventListener("click", () => {
      const id = boton.getAttribute("data-id");
      const nombre = boton.getAttribute("data-nombre");
      agregarAlCarrito(id, nombre);
    });
  });
}

// Agrega un producto al carrito o aumenta cantidad si ya existe
function agregarAlCarrito(id, nombre) {
  Swal.fire({
    icon: 'question',
    title: `¿Agregar "${nombre}" al carrito?`,
    showCancelButton: true,
    confirmButtonText: 'Sí, agregar',
    cancelButtonText: 'Cancelar'
  }).then(result => {
    if (result.isConfirmed) {
      const existe = carrito.find(p => p.id === id);
      if (existe) {
        existe.cantidad++;
      } else {
        carrito.push({ id, nombre, cantidad: 1 });
      }
      localStorage.setItem("carrito", JSON.stringify(carrito));
      actualizarContador();
      Swal.fire('Agregado', `"${nombre}" fue agregado al carrito.`, 'success');
    }
  });
}

// Mostrar el carrito con opción para sumar/restar/vaciar
botonCarrito.addEventListener("click", () => {
  if (carrito.length === 0) {
    Swal.fire('Carrito vacío', 'Agrega productos para verlos aquí.', 'info');
    return;
  }

  let contenidoHTML = carrito.map((item, index) => `
    <div class="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
      <div>
        <strong>${item.nombre}</strong><br>
        <small>Cantidad: ${item.cantidad}</small>
      </div>
      <div class="text-end">
        <div class="d-flex align-items-center mb-1">
          <button class="btn btn-sm btn-success me-1 sumar" data-index="${index}">+</button>
          <button class="btn btn-sm btn-danger restar" data-index="${index}">-</button>
        </div>
      </div>
    </div>
  `).join('');

  Swal.fire({
    title: '🛒 Carrito de compras',
    html: contenidoHTML + `<hr>
      <button id="vaciarCarrito" class="btn btn-danger w-100">Vaciar Carrito</button>`,
    showCloseButton: true,
    showConfirmButton: false,
    width: 600,
    didOpen: () => {
      // Eventos para botones sumar
      document.querySelectorAll(".sumar").forEach(boton => {
        boton.addEventListener("click", () => {
          const index = boton.getAttribute("data-index");
          carrito[index].cantidad++;
          localStorage.setItem("carrito", JSON.stringify(carrito));
          actualizarContador();
          botonCarrito.click(); // recarga modal
        });
      });
      // Eventos para botones restar
      document.querySelectorAll(".restar").forEach(boton => {
        boton.addEventListener("click", () => {
          const index = boton.getAttribute("data-index");
          carrito[index].cantidad--;
          if (carrito[index].cantidad === 0) carrito.splice(index, 1);
          localStorage.setItem("carrito", JSON.stringify(carrito));
          actualizarContador();
          botonCarrito.click();
        });
      });
      // Vaciar carrito
      document.getElementById("vaciarCarrito").addEventListener("click", () => {
        Swal.fire({
          title: '¿Estás seguro de vaciar el carrito?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Vaciar',
          cancelButtonText: 'Cancelar'
        }).then(result => {
          if (result.isConfirmed) {
            carrito = [];
            localStorage.setItem("carrito", JSON.stringify(carrito));
            actualizarContador();
            Swal.fire('Carrito vacío', 'Todos los productos han sido eliminados.', 'success');
          }
        });
      });
    }
  });
});

// Filtro de búsqueda
buscador.addEventListener("input", e => {
  const termino = e.target.value.toLowerCase();
  const filtrados = productosOriginales.filter(producto =>
    producto.strMeal.toLowerCase().includes(termino)
  );
  renderizarProductos(filtrados);
});

// Orden alfabético A-Z
document.getElementById("OrdenAZ").addEventListener("click", e => {
  e.preventDefault();
  const ordenados = [...productosOriginales].sort((a, b) => a.strMeal.localeCompare(b.strMeal));
  renderizarProductos(ordenados);
});

// Orden alfabético Z-A
document.getElementById("OrdenZA").addEventListener("click", e => {
  e.preventDefault();
  const ordenados = [...productosOriginales].sort((a, b) => b.strMeal.localeCompare(a.strMeal));
  renderizarProductos(ordenados);
});

// Inicialización: carga productos y renderiza
fetch(API_RES)
  .then(res => res.json())
  .then(data => {
    productosOriginales = data.meals;
    renderizarProductos(productosOriginales);
    actualizarContador();
  })
  .catch(err => {
    console.error("Error cargando productos:", err);
    Swal.fire('Error', 'No se pudieron cargar los productos.', 'error');
  });
