// Login + Register (same script, it checks which form is on the page)
(() => {
  renderLayout("");
  const next = new URLSearchParams(location.search).get("next");
  const target = Auth.safeNext(next);
  if (Auth.isLoggedIn()) { location.replace(target); return; }

  const link = document.getElementById("switch-link");
  if (next && link) link.href += "?next=" + encodeURIComponent(next);

  const isRegister = !!document.getElementById("register-form");
  const form = document.getElementById(isRegister ? "register-form" : "login-form");
  const errBox = document.getElementById("form-error");
  const btn = document.getElementById("submit-btn");
  const val = (id) => form.querySelector("#" + id).value;

  function validate() {
    const e = {};
    if (isRegister && val("name").trim().length < 2) e.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(val("email").trim())) e.email = "Enter a valid email address";
    if (isRegister) {
      if (val("password").length < 6) e.password = "Use at least 6 characters";
      if (val("confirm") !== val("password")) e.confirm = "Passwords don't match";
    } else if (!val("password")) e.password = "Enter your password";
    return e;
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    errBox.innerHTML = "";
    const errors = validate();
    showFieldErrors(form, errors);
    if (Object.keys(errors).length) return;

    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Please wait…";
    try {
      if (isRegister) await Auth.register(val("name").trim(), val("email").trim(), val("password"));
      else await Auth.login(val("email").trim(), val("password"));
      location.href = target;
    } catch (err) {
      errBox.innerHTML = errorHTML(err.message);
      btn.disabled = false;
      btn.textContent = label;
    }
  });
})();
