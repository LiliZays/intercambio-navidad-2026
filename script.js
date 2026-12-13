// Mostrar la portada al abrir la página
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

window.addEventListener("pageshow", () => {
    if (!location.hash) {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant"
        });
    }
}, { once: true });


// Animación de nieve navideña

document.addEventListener("DOMContentLoaded", () => {

    const snowContainer = document.getElementById("snow-container");

    if (!snowContainer) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    const cantidadCopos = 45;

    for (let i = 0; i < cantidadCopos; i++) {

        const snowflake = document.createElement("span");

        snowflake.classList.add("snowflake");

        snowflake.textContent = Math.random() > 0.7 ? "❄" : "•";

        snowflake.style.left = Math.random() * 100 + "%";

        snowflake.style.fontSize = (Math.random() * 10 + 5) + "px";

        snowflake.style.opacity = Math.random() * 0.5 + 0.2;

        snowflake.style.animationDuration =
            (Math.random() * 12 + 8) + "s";

        snowflake.style.animationDelay =
            -(Math.random() * 20) + "s";

        snowContainer.appendChild(snowflake);
    }

});


// Cuenta regresiva para Nochebuena

document.addEventListener("DOMContentLoaded", () => {

    const fechaNavidad = new Date(
        "2026-12-24T00:00:00-06:00"
    ).getTime();

    function actualizarContador() {

        const ahora = new Date().getTime();

        const diferencia = Math.max(
            0, fechaNavidad - ahora
        );

        const dias = Math.floor(
            diferencia / (1000 * 60 * 60 * 24)
        );

        const horas = Math.floor(
            (diferencia / (1000 * 60 * 60)) % 24
        );

        const minutos = Math.floor(
            (diferencia / (1000 * 60)) % 60
        );

        const segundos = Math.floor(
            (diferencia / 1000) % 60
        );

        document.getElementById("days").textContent =
            String(dias).padStart(2, "0");

        document.getElementById("hours").textContent =
            String(horas).padStart(2, "0");

        document.getElementById("minutes").textContent =
            String(minutos).padStart(2, "0");

        document.getElementById("seconds").textContent =
            String(segundos).padStart(2, "0");

        if (diferencia === 0) {

            document.querySelector(
                ".countdown-message"
            ).textContent =
                "¡Llegó Nochebuena! Que comience la magia.";

        }
    }

    actualizarContador();

    setInterval(actualizarContador, 1000);

});

// Acceso personal al intercambio.
// Colocar aquí la URL /exec SOLO cuando se autorice la publicación del backend.
// Nunca incluir claves secretas, PIN, códigos de activación ni recuperación.
const API_URL = "https://script.google.com/macros/s/AKfycbwaPQpqCY-vMS8eZsz3x-i-83AlGVLLL_Ti5pMuXDgqhDoVIHxmWceO3yblbfwLjGsv0Q/exec";

window.addEventListener("hashchange", () => {

    if (/^#invitacion=[a-f0-9]{64}$/i.test(location.hash)) {
        window.location.reload();
    }

});

// Clave privada del enlace familiar

const claveInvitacion = (() => {

    const coincidencia =
        /^#invitacion=([a-f0-9]{64})$/i.exec(
            window.location.hash
        );

    if (coincidencia) {

        const clave = coincidencia[1];

        try {
            sessionStorage.setItem(
                "claveInvitacionNavidad",
                clave
            );
        } catch (_) {}

        history.replaceState(
            null,
            "",
            location.pathname + location.search
        );

        return clave;
    }

    try {
        return sessionStorage.getItem(
            "claveInvitacionNavidad"
        ) || "";
    } catch (_) {
        return "";
    }

})();

document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);
    const demo = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
    && new URLSearchParams(location.search).get("demo") === "1";
    const participant = $("participant");
    const form = $("access-form");
    const pin = $("pin");
    const confirm = $("confirm-pin");
    const code = $("access-code");
    const submit = $("access-submit");
    const modeButtons = [...document.querySelectorAll("[data-mode]")];
    const locks = new Map();
    let mode = "login";
    let busy = false;
    let session = null;
    let nextValidation = 0;
    let validationRunning = false;

    const modes = {
        login: { title: "¡Qué gusto tenerte aquí!", help: "Escribe el PIN de 4 dígitos que configuraste al activar tu cuenta.", button: "Entrar a mi espacio", action: "iniciarSesion" },
        activate: { title: "Activa tu cuenta", help: "Usa el código de activación personal que recibiste y crea tu propio PIN de 4 dígitos.", button: "Activar mi cuenta", action: "activarCuenta" },
        recover: { title: "Recupera tu acceso", help: "Introduce el código de recuperación que guardaste y elige un PIN nuevo de 4 dígitos.", button: "Restablecer mi PIN", action: "restablecerPIN" }
    };

    $("demo-banner").hidden = !demo;

    // Demostración aislada: no consulta la red ni contiene participantes reales.
    // Se activa únicamente en localhost con ?demo=1 y sin una API configurada.
    function createDemoAPI() {
        let demoPIN = null, recovery = null, token = null, expiry = 0, demoPrefs = null;
        const attempts = new Map();
        const normalize = value => String(value || "").toUpperCase().replace(/[\s-]/g, "");
        function newRecovery() {
            const bytes = crypto.getRandomValues(new Uint8Array(6));
            return Array.from(bytes, x => x.toString(16).padStart(2,"0")).join("").toUpperCase().match(/.{4}/g).join("-");
        }
        return async ({ action, ...data }) => {
            await new Promise(resolve => setTimeout(resolve, 180));
            if (action === "comprobarConexion") return { exito: true };
            if (action === "obtenerParticipantes") return { exito: true, participantes: [{ id: "DEMO", nombre: "Invitado de prueba" }] };
            if (action === "validarSesion") return token && data.tokenSesion === token && expiry > Date.now()
                ? { valido: true, nombre: "Invitado de prueba", segundosRestantes: Math.ceil((expiry-Date.now())/1000) } : { valido: false };
            if (action === "obtenerPreferencias" || action === "guardarPreferencias") {
                if (!token || data.tokenSesion !== token || expiry <= Date.now()) return { exito: false, sesionInvalida: true };
                if (action === "guardarPreferencias") {
                    if (demoPrefs) return { exito: false, habilitado: false, guardada: true, mensaje: "Tu carta ya fue guardada y no puede modificarse." };
                    demoPrefs = { ...data.preferencias, fotos: [...data.preferencias.fotos], fechaActualizacion: new Date().toISOString() };
                    return { exito: true, mensaje: "¡Tu carta navideña se guardó definitivamente!", guardada: true, habilitado: false, fechaActualizacion: demoPrefs.fechaActualizacion };
                }
                return { exito: true, habilitado: !demoPrefs, guardada: !!demoPrefs, preferencias: demoPrefs || { talla: "", estilo: "", colores: "", comentarios: "", enlace: "", fotos: ["","",""], fechaActualizacion: "" } };
            }

if (action === "obtenerSobreSecreto") {

    if (!token ||
        data.tokenSesion !== token ||
        expiry <= Date.now()) {

        return {
            exito: false,
            sesionInvalida: true
        };
    }

    if (!demoPrefs) {
        return {
            exito: true,
            disponible: false
        };
    }

    if (data.soloEstado === true) {
        return {
            exito: true,
            disponible: true
        };
    }

    return {
        exito: true,
        disponible: true,

        destinatario: {
            nombre: "Persona de prueba",
            talla: "25 MX",
            estilo: "Cerradas y afelpadas",
            colores: "Beige, blanco o gris",
            comentarios: "Preferentemente con suela antiderrapante.",
            fotos: [...demoPrefs.fotos],
            enlace: ""
        }

    };
}

            if (action === "cerrarSesion") { if (token === data.tokenSesion) token = null; return { exito: true }; }
            if (data.id !== "DEMO") return { exito: false, mensaje: "Acceso no válido." };
            let state = attempts.get(action) || { count: 0, until: 0 };
            if (state.until > Date.now()) return { exito: false, bloqueado: true, segundosRestantes: Math.ceil((state.until-Date.now())/1000) };
            if (state.until) state = { count: 0, until: 0 };
            function fail(message) {
                state.count++;
                if (state.count >= 5) state.until = Date.now() + 300000;
                attempts.set(action, state);
                return { exito: false, mensaje: message, bloqueado: !!state.until, segundosRestantes: state.until ? 300 : 0, intentosRestantes: Math.max(0,5-state.count) };
            }
            if (action === "activarCuenta") {
                if (demoPIN !== null) return { exito: false, mensaje: "La cuenta ya está activada." };
                if (normalize(data.codigo) !== "FEST2626") return fail("Código de activación incorrecto.");
                if (!/^\d{4}$/.test(data.pin) || data.pin !== data.confirmacionPIN) return { exito: false, mensaje: "Revisa tu PIN." };
                attempts.delete(action); demoPIN = data.pin; recovery = newRecovery();
                return { exito: true, codigoRecuperacion: recovery };
            }
            if (demoPIN === null) return { exito: false, mensaje: "Primero activa tu cuenta." };
            if (action === "iniciarSesion") {
                if (data.pin !== demoPIN) return fail("PIN incorrecto.");
                attempts.delete(action); token = "DEMO-" + newRecovery(); expiry = Date.now()+1800000;
                return { exito: true, tokenSesion: token, nombre: "Invitado de prueba", duracion: 1800 };
            }
            if (action === "restablecerPIN") {
                if (normalize(data.codigo) !== normalize(recovery)) return fail("Código de recuperación incorrecto.");
                if (!/^\d{4}$/.test(data.nuevoPIN) || data.nuevoPIN !== data.confirmacionPIN) return { exito: false, mensaje: "Revisa tu PIN." };
                attempts.clear(); demoPIN = data.nuevoPIN; recovery = newRecovery(); token = null;
                return { exito: true, codigoRecuperacion: recovery };
            }
            return { exito: false, mensaje: "Acción no autorizada." };
        };
    }
    const demoAPI = demo ? createDemoAPI() : null;

    async function api(action, data = {}) {
        if (demoAPI) return demoAPI({ action, ...data });
        if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(API_URL)) {
            throw new Error("La conexión real todavía no está habilitada.");
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 25000);
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=UTF-8" },
                body: JSON.stringify({
                    accion: action,
                    ...data,
                    claveInvitacion: claveInvitacion
                }),
                redirect: "follow",
                credentials: "omit",
                signal: controller.signal
            });
            if (!response.ok) throw new Error("No fue posible conectar con el servidor.");
            const result = await response.json();
            if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("Respuesta incorrecta.");
            return result;
        } catch (_) {
            throw new Error("No pudimos confirmar la respuesta del servidor. Si estabas activando o recuperando tu cuenta, no repitas la operación sin verificar primero.");
        } finally {
            clearTimeout(timer);
        }
    }

    function feedback(message = "", ok = false) {
        $("access-feedback").textContent = message;
        $("access-feedback").dataset.kind = ok ? "ok" : "error";
    }

    function lockKey() { return participant.value + ":" + modes[mode].action; }
    function remaining() { return Math.max(0, Math.ceil(((locks.get(lockKey()) || 0) - Date.now())/1000)); }
    function formatTime(seconds) { return Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2,"0"); }

    function updateControls() {
        const locked = remaining();
        participant.disabled = busy || participant.options.length < 2;
        submit.disabled = busy || participant.disabled || !participant.value || locked > 0;
        submit.textContent = busy ? "Un momento…" : locked ? "Intenta en " + formatTime(locked) : modes[mode].button;
        modeButtons.forEach(button => button.disabled = busy);
    }

    function clearFields() { pin.value = confirm.value = code.value = ""; }

    function setMode(next) {
        mode = next;
        clearFields(); feedback();
        const extra = mode !== "login";
        $("code-field").hidden = $("confirm-field").hidden = !extra;
        code.disabled = confirm.disabled = !extra;
        code.required = confirm.required = extra;
        $("code-label").textContent = mode === "recover" ? "Código de recuperación" : "Código de activación";
        code.placeholder = mode === "recover" ? "XXXX-XXXX-XXXX" : "XXXX-XXXX";
        code.maxLength = mode === "recover" ? 14 : 9;
        $("pin-label").textContent = extra ? "Crea tu PIN de 4 dígitos" : "Tu PIN";
        $("form-title").textContent = modes[mode].title;
        $("form-help").textContent = modes[mode].help;
        modeButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
        updateControls();
        updateGuide();
    }

    async function loadParticipants() {
        $("retry-participants").hidden = true;
        participant.replaceChildren(new Option("Selecciona tu nombre", ""));
        participant.disabled = true;
        updateControls();
        $("participants-status").textContent = "Cargando participantes…";
        try {
            const result = await api("obtenerParticipantes");
            if (!result.exito || !Array.isArray(result.participantes)) throw new Error("No se pudo cargar la lista.");
            for (const p of result.participantes) {
                if (typeof p.id === "string" && typeof p.nombre === "string" && p.id && p.nombre) participant.add(new Option(p.nombre, p.id));
            }
            participant.disabled = participant.options.length < 2;
            $("participants-status").textContent = participant.disabled ? "Todavía no hay participantes confirmados." : "Selecciona tu nombre y el tipo de acceso.";
        } catch (error) {
            $("participants-status").textContent = error.message;
            $("retry-participants").hidden = false;
        }
        updateControls();
    }

    function showRecovery(value, activation) {
        $("access-entry").hidden = true;
        $("recovery-panel").hidden = false;
        $("recovery-title").textContent = activation ? "¡Tu cuenta está lista!" : "¡Tu PIN se restableció!";
        $("recovery-value").textContent = value;
        $("recovery-saved").checked = false;
        $("recovery-continue").disabled = true;
        $("copy-feedback").textContent = "";
        $("recovery-panel").scrollIntoView({ block: "center" });
    }

    function showSession(result) {
        session = { token: result.tokenSesion, end: Date.now()+Number(result.duracion)*1000 };
        nextValidation = Date.now()+60000;
        $("access-entry").hidden = true;
        $("private-panel").hidden = false;
        $("private-name").textContent = "¡Hola, " + result.nombre + "!";
        $("session-time").textContent = "Tu sesión tiene una duración máxima de 30 minutos.";
        $("private-panel").scrollIntoView({ block: "center" });
        loadLetter();
    }

    function endSession(message) {
        session = null;
        clearLetter();
        limpiarSobre();
        $("private-panel").hidden = true;
        $("private-name").textContent = "";
        $("session-time").textContent = "";
        $("access-entry").hidden = false;
        guideModeChosen = false;
        setMode("login");
        feedback(message, true);
    }

// Control del sobre secreto

function limpiarSobre() {

    $("secret-envelope").hidden = true;
    $("secret-envelope").classList.remove("is-open");

    $("secret-result").hidden = true;
    $("open-envelope").disabled = true;
    $("open-envelope").hidden = false;

    [
        "secret-name",
        "secret-size",
        "secret-style",
        "secret-colors",
        "secret-comments"
    ].forEach(id => {
        $(id).textContent = "";
    });

    $("secret-photos").replaceChildren();
    $("secret-link").hidden = true;
    $("secret-link").removeAttribute("href");

    $("envelope-status").textContent = "";
}

async function cargarEstadoSobre() {

    if (!session || !letterSaved) return;

    const actual = session;

    limpiarSobre();

    $("secret-envelope").hidden = false;

    $("envelope-status").textContent =
        "Preparando tu sorpresa...";

    try {

        const resultado = await api(
            "obtenerSobreSecreto",
            {
                tokenSesion: actual.token,
                soloEstado: true
            }
        );

        if (session !== actual) return;

        if (resultado.sesionInvalida) {
            endSession("Tu sesión ya no es válida.");
            return;
        }

        if (!resultado.exito) {
            throw new Error();
        }

        const disponible = resultado.disponible === true;

        $("open-envelope").disabled = !disponible;

        $("envelope-status").textContent = disponible
            ? "¡Tu sobre está listo! Descubre a quién sorprenderás."
            : "¡Tu carta está lista! Vuelve a ingresar cuando anunciemos que se ha realizado el sorteo.";

    } catch (_) {

        if (session !== actual) return;

        $("envelope-status").textContent =
            "No pudimos consultar tu sobre. Vuelve a iniciar sesión.";

    }
}

$("open-envelope").addEventListener("click", async () => {

    if (!session || !letterSaved) return;

    const actual = session;

    $("open-envelope").disabled = true;

    $("envelope-status").textContent =
        "Abriendo tu sobre secreto...";

    try {

        const resultado = await api(
            "obtenerSobreSecreto",
            { tokenSesion: actual.token }
        );

        if (session !== actual) return;

        if (resultado.sesionInvalida ||
            Date.now() >= actual.end) {
            endSession("Tu sesión ya no es válida.");
            return;
        }

        if (!resultado.exito) {
            throw new Error();
        }

        if (!resultado.disponible) {
            $("envelope-status").textContent =
                "Tu sobre aún no está disponible.";
            return;
        }

        const persona = resultado.destinatario;

        if (!persona || typeof persona.nombre !== "string" ||
            !persona.nombre.trim()) {
            throw new Error();
        }

        $("secret-name").textContent = persona.nombre;

        const campos = {
            "secret-size": persona.talla,
            "secret-style": persona.estilo,
            "secret-colors": persona.colores,
            "secret-comments": persona.comentarios
        };

        Object.entries(campos).forEach(([id, valor]) => {
            $(id).textContent =
                typeof valor === "string" && valor.trim()
                    ? valor
                    : "Sin preferencia indicada";
        });

        $("secret-photos").replaceChildren();

        if (Array.isArray(persona.fotos)) {

            persona.fotos.slice(0, 3).forEach(foto => {

                if (!validPhoto(foto)) return;

                const imagen = document.createElement("img");

                imagen.src = foto;
                imagen.alt = "Foto de referencia del regalo";

                $("secret-photos").appendChild(imagen);

            });

        }

        $("secret-link").hidden = true;
        $("secret-link").removeAttribute("href");

        if (persona.enlace) {

            try {

                const url = new URL(persona.enlace);

                if (url.protocol === "https:" &&
                    !url.username && !url.password) {

                    $("secret-link").href = url.href;
                    $("secret-link").hidden = false;

                }

            } catch (_) {}

        }

        $("secret-envelope").classList.add("is-open");

        $("secret-result").hidden = false;
        $("open-envelope").hidden = true;

        $("envelope-status").textContent =
            "¡Tu sobre secreto está abierto!";
       
            try {
            reproducirCampanas("sobre");
        } catch (_) {}

    } catch (_) {

        if (session !== actual) return;

        $("open-envelope").disabled = false;

        $("envelope-status").textContent =
            "No pudimos abrir tu sobre. Inténtalo nuevamente.";

    }

});

    // Carta: cada lectura y escritura usa exclusivamente la sesión actual.
    const letterKeys = ["talla", "estilo", "colores", "comentarios", "enlace"];
    let photos = ["", "", ""], letterAllowed = false, letterSaved = false, letterBusy = false, imageJobs = 0, letterGeneration = 0;

    function validPhoto(value) {
        return typeof value === "string" && value.length <= 45000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value);
    }
    function letterMessage(message, ok = false) {
        $("letter-feedback").textContent = message;
        $("letter-feedback").dataset.kind = ok ? "ok" : "error";
    }
    function photoPreview(i) {
        const img = $("photo-preview-" + (i+1));
        if (photos[i]) img.src = photos[i]; else img.removeAttribute("src");
        img.hidden = !photos[i];
        $("photo-remove-" + (i+1)).hidden = !photos[i];
    }
    function letterControls() {
        $("letter-fields").disabled = !letterAllowed || letterBusy || imageJobs > 0;
        $("letter-save").disabled = !letterAllowed || letterBusy || imageJobs > 0;
        $("letter-save").hidden = !letterAllowed;
        $("letter-warning").hidden = !letterAllowed;
        $("deadline-notice").hidden = !letterAllowed || letterSaved;
        for (let i = 0; i < 3; i++) {
            $("photo-" + (i+1)).hidden = !letterAllowed;
            $("photo-remove-" + (i+1)).hidden = !letterAllowed || !photos[i];
        }
        $("letter-save").textContent = letterBusy ? "Guardando…" : imageJobs ? "Preparando foto…" : "Guardar mi carta";
    }
    function clearLetter() {
        letterGeneration++; photos = ["","",""]; letterAllowed = letterBusy = letterSaved = false; imageJobs = 0;
        limpiarSobre();
        $("letter-form").hidden = true;
        $("letter-retry").hidden = true;
        letterKeys.forEach(key => $("pref-" + key).value = "");
        for (let i=0; i<3; i++) { $("photo-" + (i+1)).value = ""; photoPreview(i); }
        letterMessage(""); letterControls();
        $("letter-status").textContent = "Cargando tu carta…";
    }
    function savedDate(value) {
        const date = new Date(value);
        return value && !Number.isNaN(date.getTime()) ? "Última actualización: " + date.toLocaleString("es-MX", {dateStyle:"medium",timeStyle:"short"}) : "";
    }
    async function loadLetter() {
        if (!session) return;
        const current = session;
        clearLetter();
        const generation = letterGeneration;
        try {
            const result = await api("obtenerPreferencias", {tokenSesion: current.token});
            if (session !== current || generation !== letterGeneration) return;
            if (result.sesionInvalida) { endSession("Tu sesión ya no es válida."); return; }
            if (!result.exito || !result.preferencias) throw new Error(result.mensaje || "No pudimos cargar tu carta.");
            const p = result.preferencias;
            letterKeys.forEach(key => $("pref-" + key).value = typeof p[key] === "string" ? p[key] : "");
            photos = [0,1,2].map(i => validPhoto(p.fotos?.[i]) ? p.fotos[i] : "");
            photos.forEach((_,i) => photoPreview(i));
            letterSaved = result.guardada === true;
            letterAllowed = result.habilitado === true && !letterSaved;
            $("letter-status").textContent = (result.guardada ? "Tu carta está guardada definitivamente. Si necesitas corregir algo, contacta a la organizadora." : letterAllowed ? "Tu carta está abierta. Escribe tu talla de calzado." : "Las cartas están cerradas. No se pueden editar por ahora.") + (savedDate(p.fechaActualizacion) ? " " + savedDate(p.fechaActualizacion) : "");
            $("letter-form").hidden = false;
            if (letterSaved) cargarEstadoSobre();
        } catch (err) {
            if (session === current && generation === letterGeneration) { $("letter-status").textContent = err.message; $("letter-retry").hidden = false; }
        }
        if (session === current && generation === letterGeneration) letterControls();
    }
    async function compressPhoto(file) {
        if (!file || file.size > 15 * 1024 * 1024 || !file.type.startsWith("image/")) throw new Error("Elige una imagen de máximo 15 MB.");
        const url = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = url;
            await image.decode();
            if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 50000000) throw new Error("La imagen es demasiado grande. Elige otra.");
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("No pudimos preparar la fotografía.");
            for (const size of [480, 400, 320, 240, 180]) {
                const scale = Math.min(1, size / Math.max(image.naturalWidth,image.naturalHeight));
                canvas.width = Math.max(1,Math.round(image.naturalWidth*scale));
                canvas.height = Math.max(1,Math.round(image.naturalHeight*scale));
                ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height);
                ctx.drawImage(image,0,0,canvas.width,canvas.height);
                for (const quality of [.8,.65,.5,.35]) {
                    const data = canvas.toDataURL("image/jpeg",quality);
                    if (validPhoto(data)) return data;
                }
            }
            throw new Error("No pudimos comprimir esta foto. Elige otra.");
        } catch (err) {
            throw new Error("No pudimos preparar esta foto. Prueba con JPG, PNG o una captura de pantalla.");
        } finally { URL.revokeObjectURL(url); }
    }
    for (let i=0;i<3;i++) {
        const input = $("photo-" + (i+1));
        input.addEventListener("change", async () => {
            if (!letterAllowed || !session || !input.files?.[0]) return;
            const generation = letterGeneration;
            const file = input.files[0];
            imageJobs++; letterControls(); letterMessage("Preparando la foto…");
            try {
                const data = await compressPhoto(file);
                if (generation === letterGeneration && session) {photos[i] = data; photoPreview(i); letterMessage("Foto preparada. Guarda tu carta para conservarla.",true);}
            } catch (err) { if (generation === letterGeneration) letterMessage(err.message); }
            finally { if (generation === letterGeneration) { input.value = ""; imageJobs--; letterControls(); } }
        });
        $("photo-remove-" + (i+1)).addEventListener("click", () => {
            if (!letterAllowed || imageJobs || letterBusy) return;
            photos[i] = ""; input.value = ""; photoPreview(i); letterMessage("Foto quitada. Guarda los cambios.",true);
        });
    }
    $("letter-retry").addEventListener("click",loadLetter);
    $("letter-form").addEventListener("submit", async event => {
        event.preventDefault();
        if (!session || !letterAllowed || letterBusy || imageJobs || !$("letter-form").reportValidity()) return;
        const current = session, generation = letterGeneration;
        const preferencias = {
    talla: $("pref-talla").value.trim(),
    colores: "",
    estilo: "",
    comentarios: "",
    enlace: ""
};
        if (!preferencias.talla) {letterMessage("Escribe tu talla de calzado.");return;}
        if (Object.values(preferencias).some(text => /^[=+@-]/.test(text))) {letterMessage("Evita iniciar los campos con =, +, @ o guion.");return;}
        if (preferencias.enlace && !/^https:\/\/[^\s]+$/i.test(preferencias.enlace)) {letterMessage("El enlace debe comenzar con https://.");return;}
        preferencias.fotos = ["", "", ""];
        const dialog = $("letter-confirm-dialog");

if (dialog.open) return;

dialog.returnValue = "cancel";

const confirmado = await new Promise(resolve => {
    dialog.addEventListener("close", () => {
        resolve(dialog.returnValue === "confirm");
    }, { once: true });

    dialog.showModal();
});

if (!confirmado) return;

if (session !== current || generation !== letterGeneration ||
    !letterAllowed || letterBusy || imageJobs) return;
        letterBusy=true; letterControls(); letterMessage("");
        try {
            const r = await api("guardarPreferencias", { tokenSesion: current.token, preferencias });
            if (session !== current || generation !== letterGeneration) return;
            if (r.sesionInvalida) {endSession("Tu sesión ya no es válida.");return;}
            if (!r.exito) {
                if (r.guardada) { await loadLetter(); return; }
                if (r.habilitado === false) letterAllowed = false;
                letterMessage(r.mensaje || "No pudimos guardar tu carta.");
                return;
            }
            letterAllowed = false;
            letterSaved = true;
            $("letter-status").textContent = "Tu carta está guardada definitivamente. Si necesitas corregir algo, contacta a la organizadora. " + savedDate(r.fechaActualizacion);
            letterMessage(r.mensaje || "¡Tu carta navideña se guardó!",true);
           
            try {
                reproducirCampanas("carta");
            } catch (_) {}
           
            cargarEstadoSobre();
        } catch (err) {if (session === current && generation === letterGeneration) { letterMessage("No se confirmó el guardado. Vuelve a cargar tu carta para verificarlo."); $("letter-retry").hidden = false; }}
        finally {if (session === current && generation === letterGeneration) {letterBusy=false;letterControls();}}
    });

    modeButtons.forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));
    participant.addEventListener("change", () => { clearFields(); feedback(); updateControls(); });
    $("retry-participants").addEventListener("click", loadParticipants);

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (busy || !participant.value || remaining() || !form.reportValidity()) return;
        const id = participant.value, currentMode = mode, key = lockKey();
        const inputPIN = pin.value;
        const confirmation = confirm.value;
        const normalized = code.value.toUpperCase().replace(/[\s-]/g,"");
        if (mode !== "login") {
            if (inputPIN !== confirmation) { feedback("Los PIN no coinciden."); return; }
            const pattern = mode === "activate" ? /^[A-HJ-NP-Z2-9]{8}$/ : /^[0-9A-F]{12}$/;
            if (!pattern.test(normalized)) { feedback("Revisa el formato de tu código."); return; }
        }
        busy = true; feedback(); updateControls();
        try {
            const data = currentMode === "login" ? { id, pin: inputPIN }
                : currentMode === "activate" ? { id, codigo: normalized, pin: inputPIN, confirmacionPIN: confirmation }
                : { id, codigo: normalized, nuevoPIN: inputPIN, confirmacionPIN: confirmation };
            const result = await api(modes[currentMode].action, data);
            if (!result.exito) {
                if (result.bloqueado) {
                    locks.set(key, Date.now()+Math.max(1,Number(result.segundosRestantes)||300)*1000);
                    feedback("Tu acceso está bloqueado temporalmente. Podrás volver a intentar cuando termine el contador.");
                } else {
                    const attempts = Number.isInteger(result.intentosRestantes) ? " Intentos restantes: " + result.intentosRestantes + "." : "";
                    feedback((result.mensaje || "No fue posible continuar.") + attempts);
                }
            } else if (currentMode === "login") {
                if (!result.tokenSesion || !result.nombre || !(Number(result.duracion)>0)) throw new Error("La respuesta de sesión no es válida.");
                showSession(result);
            } else {
                if (!/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(result.codigoRecuperacion || "")) throw new Error("La cuenta cambió, pero no se recibió un código válido. Solicita ayuda antes de intentar nuevamente.");
                showRecovery(result.codigoRecuperacion, currentMode === "activate");
            }
        } catch (error) {
            feedback(error.message);
        } finally {
            clearFields();
            busy = false; updateControls(); updateGuide();
        }
    });

    $("recovery-saved").addEventListener("change", () => $("recovery-continue").disabled = !$("recovery-saved").checked);
    $("copy-recovery").addEventListener("click", async () => {
        const value = $("recovery-value").textContent;
        try {
            await navigator.clipboard.writeText(value);
            $("copy-feedback").textContent = "Código copiado. Guárdalo en un lugar seguro.";
        } catch (_) {
            const range = document.createRange();
            range.selectNodeContents($("recovery-value"));
            const selection = window.getSelection();
            selection.removeAllRanges(); selection.addRange(range);
            $("copy-feedback").textContent = "Código seleccionado. Cópialo manualmente.";
        }
    });
    $("recovery-continue").addEventListener("click", () => {
        if (!$("recovery-saved").checked) return;
        $("recovery-value").textContent = "";
        $("copy-feedback").textContent = "";
        $("recovery-panel").hidden = true;
        $("access-entry").hidden = false;
        guideModeChosen = true;
        setMode("login");
        feedback("Ya puedes iniciar sesión con tu PIN.", true);
    });

    $("logout").addEventListener("click", async () => {
        if (!session) return;
        const old = session;
        endSession("Sesión cerrada en este dispositivo.");
        try {
            const result = await api("cerrarSesion", { tokenSesion: old.token });
            if (!result.exito) throw new Error();
        } catch (_) {
            if (!session) feedback("La sesión se cerró en este dispositivo, pero el servidor no confirmó el cierre.");
        }
    });

    setInterval(async () => {
        updateControls();
        if (!session) return;
        const current = session;
        const seconds = Math.ceil((current.end-Date.now())/1000);
        if (seconds <= 0) { endSession("Tu sesión expiró. Vuelve a ingresar tu PIN."); return; }
        $("session-time").textContent = "Tiempo de sesión restante: " + formatTime(seconds);
        if (Date.now() >= nextValidation && !validationRunning) {
            validationRunning = true; nextValidation = Date.now()+60000;
            try {
                const r = await api("validarSesion", { tokenSesion: current.token });
                if (session !== current) return;
                if (!r.valido) endSession("Tu sesión ya no es válida. Inicia sesión nuevamente.");
                else if (Number(r.segundosRestantes)>0) current.end = Math.min(current.end, Date.now()+Number(r.segundosRestantes)*1000);
            } catch (_) {
                if (session === current) endSession("No pudimos validar tu sesión. Vuelve a iniciar sesión.");
            } finally { validationRunning = false; }
        }
    }, 1000);


    // Guía visual: no modifica los valores, el servidor ni la validación.
    let guideModeChosen = false;
    let activeGuideTarget = null;
    const guide = $("step-guide");

    function showGuide(target, message, before = false) {
        if (activeGuideTarget !== target) {
            if (activeGuideTarget) {
                activeGuideTarget.classList.remove("guide-target");
                activeGuideTarget.removeAttribute("data-guide-active");
                const oldIds = (activeGuideTarget.getAttribute("aria-describedby") || "").split(/\s+/).filter(id => id && id !== "step-guide");
                if (oldIds.length) activeGuideTarget.setAttribute("aria-describedby", oldIds.join(" "));
                else activeGuideTarget.removeAttribute("aria-describedby");
            }
            activeGuideTarget = target;
        }
        if (!target) {
            guide.hidden = true;
            return;
        }
        target.classList.add("guide-target");
        target.setAttribute("data-guide-active", "true");
        const ids = (target.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
        if (!ids.includes("step-guide")) target.setAttribute("aria-describedby", [...ids, "step-guide"].join(" "));
        // No mover el DOM si la misma pista ya se encuentra en su lugar.
        if (before ? guide.nextElementSibling !== target : target.nextElementSibling !== guide) {
            target.insertAdjacentElement(before ? "beforebegin" : "afterend", guide);
        }
        guide.classList.toggle("guide-before", before);
        if (guide.textContent !== message) guide.textContent = message;
        guide.hidden = false;
    }

    function updateGuide() {
        if (!$("recovery-panel").hidden) {
            if (!$("recovery-saved").checked) {
                showGuide($("recovery-value"), "Guarda este código en privado. Lo necesitarás si olvidas tu PIN. Después, marca la casilla de abajo.");
            } else {
                showGuide($("recovery-continue"), "¡Muy bien! Ahora toca este botón para iniciar sesión con tu PIN.", true);
            }
            return;
        }
        if (!$("private-panel").hidden) {
            if (!letterAllowed || letterBusy || $("letter-form").hidden || $("letter-confirm-dialog").open) {
                showGuide(null);
                return;
            }
            const talla = $("pref-talla");
            const valid = talla.value.trim() && !/^[=+@-]/.test(talla.value.trim());
            if (!valid) showGuide(talla, "Escribe tu talla y el sistema de medida. Por ejemplo: 24 MX.");
            else showGuide($("letter-save"), "Verifica que tu talla sea correcta y toca «Guardar mi carta».", true);
            return;
        }
        if ($("access-entry").hidden || busy || remaining() || participant.disabled) {
            showGuide(null);
            return;
        }
        if (!participant.value) {
            showGuide(participant, "Toca aquí y selecciona tu nombre de la lista.");
            return;
        }
        if (!guideModeChosen && !pin.value) {
            showGuide(document.querySelector(".access-modes"), "Selecciona «Primera vez» para activar tu cuenta. Si ya creaste tu PIN, selecciona «Iniciar sesión».");
            return;
        }
        if (mode !== "login") {
            const normalized = code.value.toUpperCase().replace(/[\s-]/g, "");
            const correctFormat = mode === "activate" ? /^[A-HJ-NP-Z2-9]{8}$/.test(normalized) : /^[0-9A-F]{12}$/.test(normalized);
            if (!correctFormat) {
                showGuide(code, mode === "activate" ? "Escribe el código de activación que recibiste por WhatsApp." : "Escribe el código de recuperación que guardaste cuando activaste tu cuenta.");
                return;
            }
        }
        if (!/^\d{4}$/.test(pin.value)) {
            showGuide(pin, mode === "login" ? "Escribe el PIN de cuatro dígitos que creaste." : "Crea un PIN de cuatro números que puedas recordar. No lo compartas.");
            return;
        }
        if (mode !== "login" && confirm.value !== pin.value) {
            showGuide(confirm, "Escribe otra vez los mismos cuatro números para confirmar tu PIN.");
            return;
        }
        showGuide(submit, mode === "activate" ? "¡Listo! Toca «Activar mi cuenta»." : mode === "recover" ? "Toca «Restablecer mi PIN»." : "Toca «Entrar a mi espacio».", true);
    }

    // El cambio de campo o de pantalla actualiza la única pista visible.
    modeButtons.forEach(button => button.addEventListener("click", () => { guideModeChosen = true; updateGuide(); }));
    participant.addEventListener("change", () => { guideModeChosen = false; updateGuide(); });
    [pin, confirm, code, $("pref-talla")].forEach(input => {
        input.addEventListener("input", () => { if (input === pin || input === code) guideModeChosen = true; updateGuide(); });
    });
    $("recovery-saved").addEventListener("change", updateGuide);
    $("letter-confirm-dialog").addEventListener("close", updateGuide);
    // Refleja también cambios asíncronos del servidor y de la validación.
    const guideObserver = new MutationObserver(updateGuide);
    [participant, $("access-entry"), $("recovery-panel"), $("private-panel"), $("letter-form"), $("letter-fields"), $("letter-save"), $("letter-confirm-dialog"), submit].forEach(node => {
        guideObserver.observe(node, {attributes: true, attributeFilter: ["hidden", "disabled", "open"]});
    });
    guideObserver.observe(participant, {childList: true});

    setMode("login");
    loadParticipants();
    updateGuide();
});


// Aparición suave al desplazarse por la página

document.addEventListener("DOMContentLoaded", () => {

    if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !("IntersectionObserver" in window)
    ) return;

    const elementos = document.querySelectorAll(`
        .countdown-section .section-label,
        .countdown-section h2,
        .countdown,
        .countdown-message,
        .welcome-section .section-label,
        .welcome-section h2,
        .welcome-section p,
        .welcome-access,
        .access-card
    `);

    const observador = new IntersectionObserver(
        (entradas) => {

            entradas.forEach(entrada => {

                if (entrada.isIntersecting) {
                    entrada.target.classList.add("visible");
                    observador.unobserve(entrada.target);
                }

            });

        },
        { threshold: 0.08 }
    );

    elementos.forEach(elemento => {
        elemento.classList.add("reveal");
        observador.observe(elemento);
    });

});

// Sonidos navideños

const sonidosNavidad = {
    entrada: new Audio("assets/campanas-navidad.mp3"),
    carta: new Audio("assets/carta-guardada.mp3"),
    sobre: new Audio("assets/sobre-secreto.mp3")
};

Object.values(sonidosNavidad).forEach(audio => {
    audio.preload = "auto";
    audio.volume = 0.5;
    audio.load();
});

function reproducirCampanas(tipo = "entrada") {
    try {
        const audio = sonidosNavidad[tipo];

        if (!audio) return;

        audio.currentTime = 0;
        audio.play().catch(() => {});

    } catch (_) {}
}

document.addEventListener("click", (event) => {
    const boton = event.target.closest(
        ".hero .main-button"
    );

    if (boton) {
        reproducirCampanas("entrada");
    }
}, true);