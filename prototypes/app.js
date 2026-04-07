(function () {
  "use strict";

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem("tsena_cart") || "[]");
    } catch (e) {
      return [];
    }
  }

  function setCart(cart) {
    localStorage.setItem("tsena_cart", JSON.stringify(cart));
    renderCartBadges();
  }

  function getViewed() {
    try {
      return JSON.parse(localStorage.getItem("tsena_viewed") || "[]");
    } catch (e) {
      return [];
    }
  }

  function setViewed(items) {
    localStorage.setItem("tsena_viewed", JSON.stringify(items.slice(0, 20)));
  }

  function getPurchases() {
    try {
      return JSON.parse(localStorage.getItem("tsena_purchases") || "[]");
    } catch (e) {
      return [];
    }
  }

  function setPurchases(items) {
    localStorage.setItem("tsena_purchases", JSON.stringify(items));
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem("tsena_user") || "null");
    } catch (e) {
      return null;
    }
  }

  function setUser(user) {
    localStorage.setItem("tsena_user", JSON.stringify(user));
  }

  function getListings() {
    try {
      return JSON.parse(localStorage.getItem("tsena_listings") || "[]");
    } catch (e) {
      return [];
    }
  }

  function setListings(items) {
    localStorage.setItem("tsena_listings", JSON.stringify(items));
  }

  function moneyToNumber(text) {
    return Number(String(text || "").replace(/[^\d]/g, "")) || 0;
  }

  function numberToMoney(num) {
    return new Intl.NumberFormat("fr-FR").format(num) + " Ar";
  }

  function renderCartBadges() {
    var count = getCart().reduce(function (sum, item) {
      return sum + (item.qty || 1);
    }, 0);

    document.querySelectorAll(".js-cart-count").forEach(function (node) {
      node.textContent = String(count);
    });

    document.querySelectorAll(".js-cart-link").forEach(function (node) {
      if (count > 0) {
        node.setAttribute("data-count", String(count));
      } else {
        node.removeAttribute("data-count");
      }
    });
  }

  function attachAddToCart() {
    document.querySelectorAll(".btn-add-cart").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();

        var card = btn.closest(".product-card");
        if (!card) return;

        var titleNode = card.querySelector(".product-title");
        var priceNode = card.querySelector(".product-price");
        var sellerNode = card.querySelector(".product-seller");

        var title = titleNode ? titleNode.textContent.trim() : "Article";
        var priceText = priceNode ? priceNode.textContent.trim() : "0 Ar";
        var seller = sellerNode ? sellerNode.textContent.trim() : "Tsena";

        var id = card.getAttribute("data-id") || title.toLowerCase().replace(/\s+/g, "-");

        var cart = getCart();
        var existing = cart.find(function (item) {
          return item.id === id;
        });

        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({ id: id, title: title, price: moneyToNumber(priceText), seller: seller, qty: 1 });
        }

        setCart(cart);
        btn.innerHTML = '<i class="fas fa-check"></i>';
        setTimeout(function () {
          btn.innerHTML = '<i class="fas fa-cart-plus"></i>';
        }, 800);
      });
    });
  }

  function attachProductLinks() {
    document.querySelectorAll(".product-card").forEach(function (card) {
      card.style.cursor = "pointer";
      card.addEventListener("click", function (event) {
        if (event.target.closest(".btn-add-cart")) return;

        var titleNode = card.querySelector(".product-title");
        var priceNode = card.querySelector(".product-price");
        var sellerNode = card.querySelector(".product-seller");

        var title = titleNode ? titleNode.textContent.trim() : "Article";
        var price = priceNode ? priceNode.textContent.trim() : "0 Ar";
        var seller = sellerNode ? sellerNode.textContent.trim() : "Tsena";

        var viewed = getViewed();
        viewed = [{ title: title, price: price, seller: seller, at: Date.now() }].concat(
          viewed.filter(function (v) {
            return v.title !== title;
          })
        );
        setViewed(viewed);

        var query =
          "?title=" +
          encodeURIComponent(title) +
          "&price=" +
          encodeURIComponent(price) +
          "&seller=" +
          encodeURIComponent(seller);

        window.location.href = "product-detail.html" + query;
      });
    });
  }

  function renderCartPage() {
    var container = document.getElementById("cart-items");
    if (!container) return;

    var cart = getCart();
    if (cart.length === 0) {
      container.innerHTML = '<div class="empty-state">Votre panier est vide.</div>';
      updateCartTotals(0, 0);
      return;
    }

    container.innerHTML = cart
      .map(function (item, idx) {
        return (
          '<div class="cart-item" data-idx="' +
          idx +
          '">\n' +
          '  <div class="cart-item-main">\n' +
          '    <div class="cart-item-title">' +
          item.title +
          "</div>\n" +
          '    <div class="cart-item-meta">Vendeur: ' +
          item.seller +
          "</div>\n" +
          '    <div class="cart-item-price">' +
          numberToMoney(item.price) +
          "</div>\n" +
          "  </div>\n" +
          '  <div class="cart-item-actions">\n' +
          '    <button class="qty-btn" data-action="dec">-</button>\n' +
          '    <span class="qty">' +
          item.qty +
          "</span>\n" +
          '    <button class="qty-btn" data-action="inc">+</button>\n' +
          '    <button class="remove-btn" data-action="remove">Supprimer</button>\n' +
          "  </div>\n" +
          "</div>"
        );
      })
      .join("");

    var totalQty = cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    var total = cart.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
    updateCartTotals(totalQty, total);

    container.querySelectorAll(".cart-item").forEach(function (row) {
      row.addEventListener("click", function (e) {
        var actionBtn = e.target.closest("button");
        if (!actionBtn) return;

        var idx = Number(row.getAttribute("data-idx"));
        var action = actionBtn.getAttribute("data-action");
        var list = getCart();
        var current = list[idx];
        if (!current) return;

        if (action === "inc") current.qty += 1;
        if (action === "dec") current.qty = Math.max(1, current.qty - 1);
        if (action === "remove") list.splice(idx, 1);

        setCart(list);
        renderCartPage();
      });
    });

    var checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.onclick = function () {
        var purchases = getPurchases();
        var now = new Date().toISOString();
        var enriched = cart.map(function (item) {
          return { title: item.title, total: item.qty * item.price, qty: item.qty, date: now };
        });
        setPurchases(enriched.concat(purchases));
        setCart([]);
        alert("Commande simulée validée avec succès.");
        renderCartPage();
      };
    }
  }

  function updateCartTotals(totalQty, total) {
    var qtyNode = document.getElementById("cart-total-qty");
    var priceNode = document.getElementById("cart-total-price");
    if (qtyNode) qtyNode.textContent = String(totalQty);
    if (priceNode) priceNode.textContent = numberToMoney(total);
  }

  function renderProductDetail() {
    var titleNode = document.getElementById("pd-title");
    if (!titleNode) return;

    var params = new URLSearchParams(window.location.search);
    var title = params.get("title") || "Article premium";
    var price = params.get("price") || "120 000 Ar";
    var seller = params.get("seller") || "Tsena Store";

    var priceNode = document.getElementById("pd-price");
    var sellerNode = document.getElementById("pd-seller");

    titleNode.textContent = title;
    if (priceNode) priceNode.textContent = price;
    if (sellerNode) sellerNode.textContent = seller;

    var addBtn = document.getElementById("pd-add-cart");
    if (addBtn) {
      addBtn.onclick = function () {
        var cart = getCart();
        var id = title.toLowerCase().replace(/\s+/g, "-");
        var existing = cart.find(function (item) {
          return item.id === id;
        });

        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({ id: id, title: title, price: moneyToNumber(price), seller: seller, qty: 1 });
        }

        setCart(cart);
        alert("Ajoute au panier.");
      };
    }

    initRatingComments(title);
  }

  function initRatingComments(productKey) {
    var stars = document.querySelectorAll(".star");
    var ratingValue = document.getElementById("rating-value");
    var submitBtn = document.getElementById("submit-review");
    var commentInput = document.getElementById("review-comment");
    var listNode = document.getElementById("reviews-list");
    if (!stars.length || !submitBtn || !commentInput || !listNode) return;

    var currentRating = 0;
    var storageKey = "tsena_reviews_" + productKey;
    var reviews = [];

    try {
      reviews = JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch (e) {
      reviews = [];
    }

    function paintStars(rating) {
      stars.forEach(function (s) {
        var value = Number(s.getAttribute("data-value"));
        s.classList.toggle("active", value <= rating);
      });
      if (ratingValue) ratingValue.textContent = String(rating);
    }

    function renderReviews() {
      if (reviews.length === 0) {
        listNode.innerHTML = '<p class="empty-reviews">Aucun commentaire pour le moment.</p>';
        return;
      }

      listNode.innerHTML = reviews
        .slice()
        .reverse()
        .map(function (r) {
          var starsText = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
          return (
            '<div class="review-item">' +
            '<div class="review-stars">' +
            starsText +
            "</div>" +
            '<div class="review-text">' +
            r.comment +
            "</div>" +
            '<div class="review-date">' +
            new Date(r.date).toLocaleString("fr-FR") +
            "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    stars.forEach(function (s) {
      s.addEventListener("click", function () {
        currentRating = Number(s.getAttribute("data-value"));
        paintStars(currentRating);
      });
    });

    submitBtn.addEventListener("click", function () {
      var comment = commentInput.value.trim();
      if (currentRating < 1 || currentRating > 5) {
        alert("Choisissez une note de 1 a 5.");
        return;
      }
      if (!comment) {
        alert("Ajoutez un commentaire.");
        return;
      }

      reviews.push({ rating: currentRating, comment: comment, date: new Date().toISOString() });
      localStorage.setItem(storageKey, JSON.stringify(reviews));
      commentInput.value = "";
      currentRating = 0;
      paintStars(0);
      renderReviews();
    });

    paintStars(0);
    renderReviews();
  }

  function renderAccountPage() {
    var soldNode = document.getElementById("acc-sold-count");
    if (!soldNode) return;

    var purchases = getPurchases();
    var viewed = getViewed();
    var cart = getCart();
    var listings = getListings();
    var user = getUser();

    var soldCountNode = document.getElementById("acc-sold-count");
    var viewedCountNode = document.getElementById("acc-viewed-count");
    var purchasesCountNode = document.getElementById("acc-purchases-count");
    var cartCountNode = document.getElementById("acc-cart-count");
    var listingsCountNode = document.getElementById("acc-listings-count");
    var usernameNode = document.getElementById("acc-username");

    var sold = Number(localStorage.getItem("tsena_fake_sold") || "17");

    if (soldCountNode) soldCountNode.textContent = String(sold);
    if (viewedCountNode) viewedCountNode.textContent = String(viewed.length);
    if (purchasesCountNode) purchasesCountNode.textContent = String(purchases.length);
    if (cartCountNode) cartCountNode.textContent = String(cart.length);
    if (listingsCountNode) listingsCountNode.textContent = String(listings.length);
    if (usernameNode) usernameNode.textContent = user ? user.name : "Invité";

    var viewedList = document.getElementById("acc-viewed-list");
    if (viewedList) {
      viewedList.innerHTML = viewed.length
        ? viewed
            .slice(0, 5)
            .map(function (v) {
              return '<li>' + v.title + ' - ' + v.price + "</li>";
            })
            .join("")
        : "<li>Aucun article consulte pour le moment.</li>";
    }

    var purchaseList = document.getElementById("acc-purchase-list");
    if (purchaseList) {
      purchaseList.innerHTML = purchases.length
        ? purchases
            .slice(0, 5)
            .map(function (p) {
              return '<li>' + p.title + ' - ' + numberToMoney(p.total) + "</li>";
            })
            .join("")
        : "<li>Aucun achat enregistre.</li>";
    }
  }

  function initSellPage() {
    var form = document.getElementById("sell-form");
    var listContainer = document.getElementById("seller-listings");
    if (!form || !listContainer) return;

    function renderSellerStats(items) {
      var activeNode = document.getElementById("sell-active-count");
      var totalNode = document.getElementById("sell-total-count");
      var revenueNode = document.getElementById("sell-potential-revenue");

      var activeCount = items.filter(function (item) {
        return item.status === "active";
      }).length;
      var potentialRevenue = items.reduce(function (sum, item) {
        return sum + (item.price || 0);
      }, 0);

      if (activeNode) activeNode.textContent = String(activeCount);
      if (totalNode) totalNode.textContent = String(items.length);
      if (revenueNode) revenueNode.textContent = numberToMoney(potentialRevenue);
    }

    function renderListings() {
      var items = getListings();
      renderSellerStats(items);

      if (!items.length) {
        listContainer.innerHTML = '<p class="empty-state">Aucune annonce publiee pour le moment.</p>';
        return;
      }

      listContainer.innerHTML = items
        .slice()
        .reverse()
        .map(function (item) {
          var badge = item.status === "sold" ? "Vendu" : "En ligne";
          var statusClass = item.status === "sold" ? "sold" : "active";
          return (
            '<article class="seller-item" data-id="' +
            item.id +
            '">' +
            '<div class="seller-item-head">' +
            '<h3>' +
            item.title +
            "</h3>" +
            '<span class="status-badge ' +
            statusClass +
            '">' +
            badge +
            "</span>" +
            "</div>" +
            '<p class="seller-item-meta">Categorie: ' +
            item.category +
            "</p>" +
            '<p class="seller-item-meta">Prix: ' +
            numberToMoney(item.price) +
            "</p>" +
            '<p class="seller-item-desc">' +
            item.description +
            "</p>" +
            '<div class="seller-item-actions">' +
            '<button class="mini-btn mark-sold" data-action="mark-sold">Marquer vendu</button>' +
            '<button class="mini-btn delete" data-action="delete">Supprimer</button>' +
            "</div>" +
            "</article>"
          );
        })
        .join("");

      listContainer.querySelectorAll(".seller-item").forEach(function (row) {
        row.addEventListener("click", function (event) {
          var btn = event.target.closest("button");
          if (!btn) return;

          var action = btn.getAttribute("data-action");
          var id = row.getAttribute("data-id");
          var current = getListings();
          var idx = current.findIndex(function (item) {
            return item.id === id;
          });
          if (idx < 0) return;

          if (action === "delete") {
            current.splice(idx, 1);
          }

          if (action === "mark-sold") {
            if (current[idx].status !== "sold") {
              current[idx].status = "sold";
              var soldCount = Number(localStorage.getItem("tsena_fake_sold") || "17");
              localStorage.setItem("tsena_fake_sold", String(soldCount + 1));
            }
          }

          setListings(current);
          renderListings();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var title = (document.getElementById("sell-title") || {}).value || "";
      var category = (document.getElementById("sell-category") || {}).value || "Autre";
      var priceText = (document.getElementById("sell-price") || {}).value || "";
      var description = (document.getElementById("sell-description") || {}).value || "";

      if (!title.trim()) {
        alert("Ajoutez un titre d'annonce.");
        return;
      }
      if (!priceText.trim()) {
        alert("Ajoutez un prix.");
        return;
      }

      var list = getListings();
      list.push({
        id: "lst_" + Date.now(),
        title: title.trim(),
        category: category,
        price: moneyToNumber(priceText),
        description: description.trim() || "Aucune description fournie.",
        status: "active",
        createdAt: new Date().toISOString()
      });

      setListings(list);
      form.reset();
      renderListings();
      alert("Annonce publiee avec succes.");
    });

    renderListings();
  }

  function initLoginPage() {
    var form = document.getElementById("login-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = (document.getElementById("login-email") || {}).value || "";
      var password = (document.getElementById("login-password") || {}).value || "";

      if (!email.includes("@") || password.length < 6) {
        alert("Email invalide ou mot de passe trop court (min 6 caracteres).");
        return;
      }

      var name = email.split("@")[0];
      setUser({ email: email, name: name, loggedInAt: new Date().toISOString() });
      window.location.href = "account.html";
    });
  }

  function wireGenericLinks() {
    document.querySelectorAll(".js-go-login").forEach(function (a) {
      a.setAttribute("href", "login.html");
    });
    document.querySelectorAll(".js-go-account").forEach(function (a) {
      a.setAttribute("href", "account.html");
    });
    document.querySelectorAll(".js-go-cart").forEach(function (a) {
      a.setAttribute("href", "cart.html");
    });
    document.querySelectorAll(".js-go-sell").forEach(function (a) {
      a.setAttribute("href", "sell.html");
    });
  }

  function initBackButtons() {
    document.querySelectorAll(".js-back-button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var fallback = btn.getAttribute("data-fallback") || "index.html";
        if (window.history.length > 1) {
          window.history.back();
          return;
        }
        window.location.href = fallback;
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    wireGenericLinks();
    renderCartBadges();
    attachAddToCart();
    attachProductLinks();
    renderCartPage();
    renderProductDetail();
    renderAccountPage();
    initLoginPage();
    initSellPage();
    initBackButtons();
  });
})();
