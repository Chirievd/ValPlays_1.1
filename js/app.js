(function () {
  "use strict";

  const STORAGE_CART_KEY = "valplays_cart_v1";
  const STORAGE_ORDERS_KEY = "valplays_orders_v1";

  let catalogo = [];
  let recomendaciones = null;
  let cart = []; // [{ id, qty }]
  let orders = [];
  let abVersion = "B";

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCLP(amount) {
    return "$" + Number(amount).toLocaleString("es-CL") + " CLP";
  }

  function getGameById(id) {
    return catalogo.find((g) => g.id === id);
  }

  function getCartQty(id) {
    const item = cart.find((c) => c.id === id);
    return item ? item.qty : 0;
  }

  function getRemainingStock(id) {
    const game = getGameById(id);
    if (!game) return 0;
    return Math.max(0, game.stock - getCartQty(id));
  }

  function getBuyButtonLabel() {
    return abVersion === "A" ? "Agregar" : "Agregar al carrito";
  }

  function loadLocalState() {
    try {
      const c = localStorage.getItem(STORAGE_CART_KEY);
      if (c) cart = JSON.parse(c);
      const o = localStorage.getItem(STORAGE_ORDERS_KEY);
      if (o) orders = JSON.parse(o);
    } catch (e) {
      cart = [];
      orders = [];
    }
  }

  function saveCart() {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  }

  function saveOrders() {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  }

  // Prueba A/B: Versión A (Naranjo Neón) vs Versión B (Verde Neón)
  function setABVersion(ver) {
    abVersion = ver === "A" ? "A" : "B";
    document.body.classList.toggle("ab-version-a", abVersion === "A");
    document.body.classList.toggle("ab-version-b", abVersion === "B");
    const btnA = document.getElementById("btn-ab-a");
    const btnB = document.getElementById("btn-ab-b");
    if (btnA && btnB) {
      btnA.classList.toggle("active", abVersion === "A");
      btnA.setAttribute("aria-pressed", String(abVersion === "A"));
      btnB.classList.toggle("active", abVersion === "B");
      btnB.setAttribute("aria-pressed", String(abVersion === "B"));
    }
    renderCatalog();
    renderRecommendations();
  }

  async function loadData() {
    try {
      const [catRes, recRes] = await Promise.all([
        fetch("data/catalogo.json"),
        fetch("data/recomendaciones.json")
      ]);
      if (!catRes.ok || !recRes.ok) throw new Error("HTTP error");
      catalogo = await catRes.json();
      recomendaciones = await recRes.json();
    } catch (err) {
      catalogo = window.VALPLAYS_CATALOGO_FALLBACK || [];
      recomendaciones = window.VALPLAYS_RECOMENDACIONES_FALLBACK || null;
    }
  }

  // F03 Búsqueda, Categoría y Ordenamiento por precio (Menor a mayor / Mayor a menor)
  function getFilteredCatalog() {
    const query = (document.getElementById("search-input").value || "").trim().toLowerCase();
    const cat = document.getElementById("category-select").value;
    const priceOrder = document.getElementById("price-select").value;

    const filtered = catalogo.filter((g) => {
      const matchText =
        !query ||
        g.titulo.toLowerCase().includes(query) ||
        g.descripcion.toLowerCase().includes(query) ||
        g.plataforma.toLowerCase().includes(query);
      const matchCat = cat === "todas" || g.categoria === cat;
      return matchText && matchCat;
    });

    if (priceOrder === "asc") {
      filtered.sort((a, b) => a.precio - b.precio);
    } else if (priceOrder === "desc") {
      filtered.sort((a, b) => b.precio - a.precio);
    }

    return filtered;
  }

  // F02 Tarjetas limpias (sin descripción en tarjeta, carátula completa sin recorte)
  function renderCatalog() {
    const grid = document.getElementById("catalog-grid");
    const emptyState = document.getElementById("empty-catalog-state");
    const counter = document.getElementById("results-counter");
    const items = getFilteredCatalog();

    counter.textContent = `Mostrando ${items.length} de ${catalogo.length} juegos`;

    if (items.length === 0) {
      grid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    grid.innerHTML = items
      .map((g) => {
        const rem = getRemainingStock(g.id);
        const disabledAttr = rem === 0 ? "disabled" : "";
        const btnText = rem === 0 ? "Sin stock" : getBuyButtonLabel();
        const stockText = rem === 0 ? "Agotado" : `${rem} disp.`;

        return `
          <article class="game-card">
            <div class="game-cover-wrap">
              <img src="${escapeHTML(g.imagen)}" alt="Carátula de ${escapeHTML(g.titulo)}" class="game-cover" loading="lazy">
            </div>
            <div class="game-body">
              <span class="game-cat-badge">${escapeHTML(g.categoria)}</span>
              <h3 class="game-title">${escapeHTML(g.titulo)}</h3>
              <div class="game-meta">
                <span class="game-price">${formatCLP(g.precio)}</span>
                <span class="game-stock ${rem === 0 ? "out" : ""}">${stockText}</span>
              </div>
              <div class="game-actions">
                <button type="button" class="btn-primary add-to-cart-btn" data-id="${escapeHTML(g.id)}" ${disabledAttr}>
                  ${escapeHTML(btnText)}
                </button>
                <button type="button" class="btn-secondary view-detail-btn" data-id="${escapeHTML(g.id)}">
                  Ver ficha y condiciones
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // F04 Modal de Ficha de Producto (contiene la descripción completa y condiciones)
  function openProductModal(id) {
    const g = getGameById(id);
    if (!g) return;
    const rem = getRemainingStock(g.id);
    const clusterInfo = recomendaciones && recomendaciones.clusters ? recomendaciones.clusters[g.id] : null;
    const modal = document.getElementById("product-modal");
    const body = document.getElementById("product-modal-body");

    let simHtml = "";
    if (clusterInfo && clusterInfo.similares_ids) {
      const availSim = clusterInfo.similares_ids
        .map((sid) => getGameById(sid))
        .filter((sg) => sg && getRemainingStock(sg.id) > 0)
        .slice(0, 3);
      if (availSim.length > 0) {
        simHtml = `
          <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-subtle);">
            <strong>Similares (K-Means · ${escapeHTML(clusterInfo.cluster_nombre)}):</strong>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
              ${availSim
                .map(
                  (sg) =>
                    `<button type="button" class="btn-secondary view-detail-btn" data-id="${escapeHTML(sg.id)}" style="padding:6px 10px; font-size:0.82rem;">${escapeHTML(sg.titulo)} (${formatCLP(sg.precio)})</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      }
    }

    body.innerHTML = `
      <div class="modal-product-grid">
        <div style="background:#060911; border-radius:12px; padding:8px; display:flex; align-items:center; justify-content:center;">
          <img src="${escapeHTML(g.imagen)}" alt="Carátula de ${escapeHTML(g.titulo)}" style="border-radius:8px; max-height:360px; width:auto; object-fit:contain;">
        </div>
        <div>
          <span class="game-cat-badge">${escapeHTML(g.categoria)}</span>
          <h2 id="modal-title" style="margin:0 0 8px; font-size:1.3rem;">${escapeHTML(g.titulo)}</h2>
          <p style="color:var(--text-secondary); margin:0 0 12px;">${escapeHTML(g.descripcion)}</p>
          <p style="margin:0 0 6px;"><strong>Plataforma:</strong> ${escapeHTML(g.plataforma)} · <strong>Año:</strong> ${g.anio}</p>
          <p style="margin:0 0 6px;"><strong>Disponibilidad actual:</strong> ${rem} de ${g.stock} claves disponibles</p>
          <p style="margin:0 0 12px; font-size:1.35rem; font-weight:800;">${formatCLP(g.precio)}</p>
          <div style="background:var(--bg-base); border:1px solid var(--border-subtle); padding:10px; border-radius:8px; font-size:0.85rem; color:var(--text-secondary); margin-bottom:14px;">
            <strong>Condiciones de compra y activación:</strong><br>${escapeHTML(g.condiciones)}
          </div>
          <button type="button" class="btn-primary full-width add-to-cart-btn" data-id="${escapeHTML(g.id)}" ${rem === 0 ? "disabled" : ""}>
            ${rem === 0 ? "Sin stock disponible" : escapeHTML(getBuyButtonLabel())}
          </button>
          ${simHtml}
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
  }

  function closeProductModal() {
    document.getElementById("product-modal").classList.add("hidden");
  }

  // Sección 4: Recomendador ML
  function initRecommendations() {
    if (!recomendaciones) return;
    const select = document.getElementById("profile-select");
    select.innerHTML = recomendaciones.perfiles
      .map((p) => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.nombre)}</option>`)
      .join("");
    renderRecommendations();
  }

  function renderRecommendations() {
    if (!recomendaciones) return;
    const select = document.getElementById("profile-select");
    const metaBox = document.getElementById("ml-model-meta");
    const grid = document.getElementById("ml-recommendations-grid");
    const warnBox = document.getElementById("ml-stock-warning");

    const profile = recomendaciones.perfiles.find((p) => p.id === select.value) || recomendaciones.perfiles[0];
    if (!profile) return;

    metaBox.innerHTML = `
      <strong>Salida Modelo Supervisado:</strong> ${escapeHTML(profile.categoria_predicha_rf)}<br>
      <span>Accuracy validación sintética: ${(recomendaciones.meta.accuracy_validacion_sintetica * 100).toFixed(1)}% (${recomendaciones.meta.registros_sinteticos} registros sintéticos)</span>
    `;

    const excludedOutOfStock = [];
    const availableRecs = [];

    for (const gid of profile.recomendados_ids) {
      const g = getGameById(gid);
      if (!g) continue;
      if (getRemainingStock(gid) <= 0) {
        excludedOutOfStock.push(g.titulo);
      } else {
        availableRecs.push(g);
      }
    }

    if (excludedOutOfStock.length > 0) {
      warnBox.textContent = `Filtro de disponibilidad activo: se omitió "${excludedOutOfStock.join(", ")}" de las recomendaciones porque no tiene stock disponible en este momento.`;
      warnBox.classList.remove("hidden");
    } else {
      warnBox.classList.add("hidden");
    }

    const top3 = availableRecs.slice(0, 3);
    grid.innerHTML = top3
      .map((g) => {
        const cl = recomendaciones.clusters[g.id];
        return `
          <article class="rec-card">
            <span class="rec-cluster-tag">Clúster K-Means: ${escapeHTML(cl ? cl.cluster_nombre : "General")}</span>
            <h3 style="margin:0; font-size:1.05rem;">${escapeHTML(g.titulo)}</h3>
            <p style="margin:0; font-size:0.85rem; color:var(--text-secondary);">${escapeHTML(g.categoria)} · ${getRemainingStock(g.id)} disp.</p>
            <strong style="font-size:1.1rem;">${formatCLP(g.precio)}</strong>
            <div style="display:flex; gap:8px; margin-top:auto;">
              <button type="button" class="btn-primary add-to-cart-btn" data-id="${escapeHTML(g.id)}" style="flex:1; padding:8px 10px; font-size:0.85rem;">
                ${escapeHTML(getBuyButtonLabel())}
              </button>
              <button type="button" class="btn-secondary view-detail-btn" data-id="${escapeHTML(g.id)}" style="padding:8px 10px; font-size:0.85rem;">
                Ficha
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // F05 & F06 Carrito
  function addToCart(id) {
    const g = getGameById(id);
    if (!g) return;
    const rem = getRemainingStock(id);
    if (rem <= 0) {
      showCartMessage(`No puedes agregar más unidades de "${g.titulo}": alcanzaste el stock máximo (${g.stock}).`, true);
      return;
    }
    const existing = cart.find((c) => c.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, qty: 1 });
    }
    saveCart();
    updateCartUI();
    renderCatalog();
    renderRecommendations();
    showCartMessage(`"${g.titulo}" agregado al carrito.`, false);
  }

  function updateCartQty(id, delta) {
    const g = getGameById(id);
    const item = cart.find((c) => c.id === id);
    if (!g || !item) return;

    const nextQty = item.qty + delta;
    if (nextQty < 1) {
      removeFromCart(id);
      return;
    }
    if (nextQty > g.stock) {
      showCartMessage(`Stock máximo alcanzado para "${g.titulo}" (${g.stock} unidades).`, true);
      return;
    }
    item.qty = nextQty;
    saveCart();
    updateCartUI();
    renderCatalog();
    renderRecommendations();
  }

  function removeFromCart(id) {
    cart = cart.filter((c) => c.id !== id);
    saveCart();
    updateCartUI();
    renderCatalog();
    renderRecommendations();
  }

  function showCartMessage(msg, isError) {
    const box = document.getElementById("cart-status-msg");
    box.textContent = msg;
    box.className = "form-feedback " + (isError ? "error-box" : "success-box");
    setTimeout(() => {
      if (box.textContent === msg) {
        box.textContent = "";
        box.className = "form-feedback";
      }
    }, 3500);
  }

  function getShippingCost() {
    const sel = document.getElementById("delivery-select");
    const opt = sel.options[sel.selectedIndex];
    return opt ? Number(opt.dataset.cost || 0) : 0;
  }

  function updateCartUI() {
    const totalCount = cart.reduce((acc, c) => acc + c.qty, 0);
    document.getElementById("cart-count-badge").textContent = String(totalCount);

    const container = document.getElementById("cart-items-container");
    const totalsBox = document.getElementById("cart-totals-box");
    const chkForm = document.getElementById("checkout-form");

    if (cart.length === 0) {
      container.innerHTML = `<div class="empty-state"><p>Tu carrito está vacío. Agrega al menos un juego del catálogo para iniciar la compra de prueba.</p></div>`;
      totalsBox.classList.add("hidden");
      chkForm.classList.add("hidden");
      return;
    }

    totalsBox.classList.remove("hidden");
    chkForm.classList.remove("hidden");

    let subtotal = 0;
    container.innerHTML = cart
      .map((item) => {
        const g = getGameById(item.id);
        if (!g) return "";
        const lineTotal = g.precio * item.qty;
        subtotal += lineTotal;
        return `
          <div class="cart-item-row">
            <div class="cart-item-top">
              <strong>${escapeHTML(g.titulo)}</strong>
              <button type="button" class="btn-ghost-danger remove-cart-btn" data-id="${escapeHTML(g.id)}" style="padding:2px 8px; font-size:0.78rem;">Eliminar</button>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div class="cart-qty-controls">
                <button type="button" class="qty-btn qty-dec" data-id="${escapeHTML(g.id)}" aria-label="Disminuir cantidad de ${escapeHTML(g.titulo)}">−</button>
                <span aria-label="Cantidad">${item.qty}</span>
                <button type="button" class="qty-btn qty-inc" data-id="${escapeHTML(g.id)}" aria-label="Aumentar cantidad de ${escapeHTML(g.titulo)}">+</button>
                <span style="font-size:0.78rem; color:var(--text-secondary);">(Máx ${g.stock})</span>
              </div>
              <strong>${formatCLP(lineTotal)}</strong>
            </div>
          </div>
        `;
      })
      .join("");

    const shipping = getShippingCost();
    const total = subtotal + shipping;
    document.getElementById("summary-subtotal").textContent = formatCLP(subtotal);
    document.getElementById("summary-shipping").textContent = formatCLP(shipping);
    document.getElementById("summary-total").textContent = formatCLP(total);
  }

  // F07 & F08 Checkout con medio de pago simulado y confirmación persistente
  function handleCheckoutSubmit(e) {
    e.preventDefault();
    const errBox = document.getElementById("checkout-errors");
    const confBox = document.getElementById("checkout-confirmation");
    confBox.classList.add("hidden");

    const name = document.getElementById("chk-name").value.trim();
    const email = document.getElementById("chk-email").value.trim();
    const paymentMethod = document.getElementById("payment-method").value;
    const terms = document.getElementById("chk-terms").checked;
    const deliverySel = document.getElementById("delivery-select");
    const deliveryLabel = deliverySel.options[deliverySel.selectedIndex].text;

    const errores = [];
    if (cart.length === 0) {
      errores.push("El carrito está vacío: agrega al menos un juego antes de confirmar.");
    }
    if (name.length < 3) {
      errores.push("Nombre completo: escribe al menos 3 caracteres (ej: Matías Valdés).");
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errores.push("Correo electrónico inválido: ingresa un formato válido como usuario@dominio.cl.");
    }
    if (!paymentMethod) {
      errores.push("Medio de pago: selecciona Transferencia, Débito o Crédito (simulación).");
    }
    if (!terms) {
      errores.push("Casilla obligatoria: marca la aceptación de condiciones y simulación sin cobro real.");
    }

    if (errores.length > 0) {
      errBox.innerHTML = `<strong>Corrige los siguientes puntos (tus datos se conservan):</strong><ul style="margin:6px 0 0; padding-left:18px;">${errores.map((m) => `<li>${escapeHTML(m)}</li>`).join("")}</ul>`;
      errBox.classList.remove("hidden");
      return;
    }

    errBox.classList.add("hidden");

    let subtotal = 0;
    const orderItems = cart.map((c) => {
      const g = getGameById(c.id);
      const line = g.precio * c.qty;
      subtotal += line;
      return {
        id: g.id,
        titulo: g.titulo,
        cantidad: c.qty,
        precioUnitario: g.precio,
        subtotalLinea: line
      };
    });

    const shipping = getShippingCost();
    const total = subtotal + shipping;
    const orderId = "VP-2026-" + Math.floor(1000 + Math.random() * 9000);

    const newOrder = {
      numeroPedido: orderId,
      fecha: new Date().toLocaleString("es-CL"),
      compradorFicticio: name,
      correoFicticio: email,
      modalidad: deliveryLabel,
      medioPago: paymentMethod,
      costoEntrega: shipping,
      subtotal,
      total,
      estado: "Confirmado (Simulación sin cobro real)",
      items: orderItems
    };

    orders.unshift(newOrder);
    saveOrders();

    cart = [];
    saveCart();
    updateCartUI();
    renderCatalog();
    renderRecommendations();
    renderOrders();

    confBox.innerHTML = `
      <h3 style="margin:0 0 8px;">Pedido de prueba ${escapeHTML(orderId)} confirmado</h3>
      <p style="margin:0 0 8px;"><strong>Simulación de pago:</strong> No se efectuó ningún cobro real.</p>
      <p style="margin:0 0 8px;">
        <strong>Medio seleccionado:</strong> ${escapeHTML(paymentMethod)}<br>
        <strong>Modalidad:</strong> ${escapeHTML(deliveryLabel)}<br>
        <strong>Total simulado:</strong> ${formatCLP(total)}
      </p>
      <p style="margin:0; font-size:0.88rem;">Tu pedido quedó guardado en la sección "Mis Pedidos de Prueba Guardados" y puedes recargar la página (F5) para consultarlo.</p>
    `;
    confBox.classList.remove("hidden");
  }

  function renderOrders() {
    const list = document.getElementById("orders-list");
    if (orders.length === 0) {
      list.innerHTML = `<div class="empty-state"><p>Aún no has realizado pedidos de prueba en este navegador.</p></div>`;
      return;
    }

    list.innerHTML = orders
      .map(
        (o) => `
        <article class="order-card">
          <div class="order-card-head">
            <div>
              <strong>Pedido ${escapeHTML(o.numeroPedido)}</strong>
              <span style="color:var(--text-secondary); font-size:0.85rem;"> · ${escapeHTML(o.fecha)}</span>
            </div>
            <span class="status-pill">${escapeHTML(o.estado)}</span>
          </div>
          <p style="margin:0 0 8px; font-size:0.9rem; color:var(--text-secondary);">
            <strong>Comprador (ficticio):</strong> ${escapeHTML(o.compradorFicticio)} (${escapeHTML(o.correoFicticio)})<br>
            <strong>Modalidad:</strong> ${escapeHTML(o.modalidad)}<br>
            <strong>Medio de pago:</strong> ${escapeHTML(o.medioPago || "Simulación")}
          </p>
          <ul style="margin:0 0 10px; padding-left:18px; font-size:0.9rem;">
            ${o.items.map((it) => `<li>${escapeHTML(it.titulo)} × ${it.cantidad} — ${formatCLP(it.subtotalLinea)}</li>`).join("")}
          </ul>
          <div style="font-size:0.95rem;">
            Subtotal: ${formatCLP(o.subtotal)} · Entrega: ${formatCLP(o.costoEntrega)} · <strong>Total: ${formatCLP(o.total)}</strong>
          </div>
        </article>
      `
      )
      .join("");
  }

  function openCartDrawer() {
    document.getElementById("cart-drawer").classList.remove("hidden");
    document.getElementById("checkout-confirmation").classList.add("hidden");
  }

  function closeCartDrawer() {
    document.getElementById("cart-drawer").classList.add("hidden");
  }

  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const ab = params.get("ab");
    if (ab === "A" || ab === "B") setABVersion(ab);

    const cat = params.get("categoria");
    if (cat) {
      const sel = document.getElementById("category-select");
      for (const opt of sel.options) {
        if (opt.value.toLowerCase().includes(cat.toLowerCase())) {
          sel.value = opt.value;
          break;
        }
      }
      renderCatalog();
    }

    const juego = params.get("juego");
    if (juego && getGameById(juego)) {
      openProductModal(juego);
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    loadLocalState();
    await loadData();

    renderCatalog();
    initRecommendations();
    updateCartUI();
    renderOrders();
    applyUrlParams();

    document.getElementById("search-input").addEventListener("input", renderCatalog);
    document.getElementById("category-select").addEventListener("change", renderCatalog);
    document.getElementById("price-select").addEventListener("change", renderCatalog);

    const resetFilters = () => {
      document.getElementById("search-input").value = "";
      document.getElementById("category-select").value = "todas";
      document.getElementById("price-select").value = "default";
      renderCatalog();
    };
    document.getElementById("reset-filters-btn").addEventListener("click", resetFilters);
    document.getElementById("empty-reset-btn").addEventListener("click", resetFilters);

    document.getElementById("btn-ab-a").addEventListener("click", () => setABVersion("A"));
    document.getElementById("btn-ab-b").addEventListener("click", () => setABVersion("B"));
    document.getElementById("profile-select").addEventListener("change", renderRecommendations);

    document.body.addEventListener("click", (e) => {
      const addBtn = e.target.closest(".add-to-cart-btn");
      if (addBtn) {
        addToCart(addBtn.dataset.id);
        return;
      }
      const detailBtn = e.target.closest(".view-detail-btn");
      if (detailBtn) {
        openProductModal(detailBtn.dataset.id);
        return;
      }
      const incBtn = e.target.closest(".qty-inc");
      if (incBtn) {
        updateCartQty(incBtn.dataset.id, 1);
        return;
      }
      const decBtn = e.target.closest(".qty-dec");
      if (decBtn) {
        updateCartQty(decBtn.dataset.id, -1);
        return;
      }
      const remBtn = e.target.closest(".remove-cart-btn");
      if (remBtn) {
        removeFromCart(remBtn.dataset.id);
      }
    });

    document.getElementById("close-product-modal").addEventListener("click", closeProductModal);
    document.getElementById("product-modal").addEventListener("click", (e) => {
      if (e.target.id === "product-modal") closeProductModal();
    });

    document.getElementById("open-cart-btn").addEventListener("click", openCartDrawer);
    document.getElementById("close-cart-btn").addEventListener("click", closeCartDrawer);
    document.getElementById("cart-drawer").addEventListener("click", (e) => {
      if (e.target.id === "cart-drawer") closeCartDrawer();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProductModal();
        closeCartDrawer();
      }
    });

    document.getElementById("delivery-select").addEventListener("change", updateCartUI);
    document.getElementById("checkout-form").addEventListener("submit", handleCheckoutSubmit);

    document.getElementById("clear-orders-btn").addEventListener("click", () => {
      orders = [];
      saveOrders();
      renderOrders();
    });
  });
})();
