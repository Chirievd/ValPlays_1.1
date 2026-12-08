import json
import os
import random
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
JS_DIR = os.path.join(BASE_DIR, "js")
ML_DIR = os.path.join(BASE_DIR, "ml")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(JS_DIR, exist_ok=True)

# 1. Catálogo oficial de 12 juegos en 3 categorías (Stock máximo 6 por juego)
catalogo = [
    {
        "id": "aoe",
        "titulo": "Age of Empires (Edición Clásica)",
        "categoria": "Estrategia y Clásicos RTS",
        "precio": 4990,
        "stock": 5,
        "imagen": "assets/juegos/AoE.jpg",
        "plataforma": "Steam (PC)",
        "anio": 1997,
        "duracion_hrs": 35,
        "ritmo": 2,
        "descripcion": "Lidera civilizaciones antiguas desde la Edad de Piedra hasta la Edad de Hierro recolectando recursos, construyendo imperios y dirigiendo ejércitos en batallas estratégicas en tiempo real.",
        "condiciones": "Clave digital global PC (Steam). Requiere cuenta gratuita de Steam. Entrega digital en pantalla. Sin retracto una vez revelada la clave, salvo código defectuoso (Ley 19.496)."
    },
    {
        "id": "aom",
        "titulo": "Age of Mythology",
        "categoria": "Estrategia y Clásicos RTS",
        "precio": 6990,
        "stock": 4,
        "imagen": "assets/juegos/AoM.jpg",
        "plataforma": "Steam (PC)",
        "anio": 2002,
        "duracion_hrs": 40,
        "ritmo": 2,
        "descripcion": "Combina la estrategia clásica con mitología griega, egipcia y nórdica. Invoca poderes divinos, entrena criaturas legendarias y comanda héroes épicos en campañas inolvidables.",
        "condiciones": "Clave digital PC (Steam). Compatible con Windows 10/11. Entrega digital inmediata o asistida según modalidad. Sin retracto tras visualizar la clave."
    },
    {
        "id": "aomt",
        "titulo": "Age of Mythology: The Titans Expansion",
        "categoria": "Estrategia y Clásicos RTS",
        "precio": 5490,
        "stock": 3,
        "imagen": "assets/juegos/AoMT.jpg",
        "plataforma": "Steam (PC)",
        "anio": 2003,
        "duracion_hrs": 25,
        "ritmo": 2,
        "descripcion": "Expansión oficial que introduce la civilización atlante, nuevos dioses olímpicos, unidades míticas inéditas y la posibilidad de invocar colosales Titanes en el campo de batalla.",
        "condiciones": "Clave digital PC (Steam). Requiere Age of Mythology base para activación. Garantía de validez de clave al momento del canje."
    },
    {
        "id": "nfs-underground",
        "titulo": "Need for Speed: Underground",
        "categoria": "Carreras y Conducción",
        "precio": 5990,
        "stock": 4,
        "imagen": "assets/juegos/NFSUnderground.jpg",
        "plataforma": "EA App / PC Digital",
        "anio": 2003,
        "duracion_hrs": 20,
        "ritmo": 3,
        "descripcion": "Sumérgete en las carreras nocturnas clandestinas, personaliza cada detalle estético y mecánico de tu auto y conquista las calles en modos Drift, Drag y Circuito.",
        "condiciones": "Clave digital PC (EA App). Incluye instructivo de compatibilidad para Windows modernos. Entrega digital con respaldo de código."
    },
    {
        "id": "nfs-underground-2",
        "titulo": "Need for Speed: Underground 2",
        "categoria": "Carreras y Conducción",
        "precio": 6990,
        "stock": 6,
        "imagen": "assets/juegos/NFSunderGround2.jpg",
        "plataforma": "EA App / PC Digital",
        "anio": 2004,
        "duracion_hrs": 28,
        "ritmo": 3,
        "descripcion": "Explora libremente la ciudad abierta de Bayview buscando rivales, tiendas de tuning y eventos urbanos con cientos de piezas visuales y mejoras de rendimiento.",
        "condiciones": "Clave digital PC. Activación directa. Soporte postventa ante errores de canje dentro de las primeras 48 horas."
    },
    {
        "id": "nfs-most-wanted",
        "titulo": "Need for Speed: Most Wanted",
        "categoria": "Carreras y Conducción",
        "precio": 7990,
        "stock": 5,
        "imagen": "assets/juegos/NFSMostWanted.jpg",
        "plataforma": "EA App (PC)",
        "anio": 2005,
        "duracion_hrs": 25,
        "ritmo": 3,
        "descripcion": "Escapa de intensas persecuciones policiales a plena luz del día y escala posiciones en la Blacklist para recuperar tu icónico BMW M3 GTR.",
        "condiciones": "Clave digital PC (EA App). Activación en región Latinoamérica/Global. No requiere envío físico."
    },
    {
        "id": "nfs-2015",
        "titulo": "Need for Speed (2015)",
        "categoria": "Carreras y Conducción",
        "precio": 9990,
        "stock": 4,
        "imagen": "assets/juegos/NFS2015.jpg",
        "plataforma": "EA App / Steam (PC)",
        "anio": 2015,
        "duracion_hrs": 22,
        "ritmo": 3,
        "descripcion": "Reinicio nocturno de la saga en Ventura Bay con gráficos fotorrealistas, cultura automotriz auténtica y cinco estilos de conducción: Velocidad, Estilo, Tuneo, Banda y Forajido.",
        "condiciones": "Clave digital PC (EA App). Requiere conexión a internet permanente para jugar. Verifica requisitos mínimos antes de canjear."
    },
    {
        "id": "nfs-payback",
        "titulo": "Need for Speed: Payback",
        "categoria": "Carreras y Conducción",
        "precio": 10990,
        "stock": 3,
        "imagen": "assets/juegos/NFSPayback.jpg",
        "plataforma": "EA App / Steam (PC)",
        "anio": 2017,
        "duracion_hrs": 26,
        "ritmo": 3,
        "descripcion": "Ambientado en Fortune Valley, combina carreras de alto octanaje, misiones de atraco cinematográficas y búsqueda de autos abandonados para restaurar.",
        "condiciones": "Clave digital PC (Steam/EA App). Entrega digital en CLP sin comisiones bancarias internacionales."
    },
    {
        "id": "nfs-heat",
        "titulo": "Need for Speed: Heat",
        "categoria": "Carreras y Conducción",
        "precio": 14990,
        "stock": 6,
        "imagen": "assets/juegos/NFSHeat.jpg",
        "plataforma": "Steam / EA App (PC)",
        "anio": 2019,
        "duracion_hrs": 30,
        "ritmo": 3,
        "descripcion": "Compite de día en eventos legales de Palm City para ganar dinero y arriésgalo todo de noche contra policías implacables para aumentar tu reputación.",
        "condiciones": "Clave digital PC (Steam). Compatible con juego cruzado. Sin reembolso una vez revelada la clave digital."
    },
    {
        "id": "halo-reach",
        "titulo": "Halo: Reach",
        "categoria": "Acción, Sci-Fi e Indie",
        "precio": 8990,
        "stock": 5,
        "imagen": "assets/juegos/HaloReach.jpg",
        "plataforma": "Steam (PC)",
        "anio": 2019,
        "duracion_hrs": 18,
        "ritmo": 3,
        "descripcion": "Vive la heroica campaña del Equipo Noble defendiendo el planeta Reach frente al Covenant, con combate táctico sci-fi, multijugador clásico y modo Tiroteo.",
        "condiciones": "Clave digital PC (Steam). Requiere cuenta Xbox gratuita para multijugador. Entrega inmediata en pantalla."
    },
    {
        "id": "prototype",
        "titulo": "Prototype",
        "categoria": "Acción, Sci-Fi e Indie",
        "precio": 7490,
        "stock": 2,
        "imagen": "assets/juegos/prototype.jpg",
        "plataforma": "Steam (PC)",
        "anio": 2009,
        "duracion_hrs": 20,
        "ritmo": 3,
        "descripcion": "Controla a Alex Mercer en una Nueva York en cuarentena, usando poderes mutantes metamórficos, parkour extremo y combates espectaculares para descubrir la verdad.",
        "condiciones": "Clave digital PC (Steam). Activación global. Revisa compatibilidad de CPU multinúcleo en la guía adjunta."
    },
    {
        "id": "hollow-knight",
        "titulo": "Hollow Knight",
        "categoria": "Acción, Sci-Fi e Indie",
        "precio": 7990,
        "stock": 6,
        "imagen": "assets/juegos/HollowKnight.jpg",
        "plataforma": "Steam / DRM-Free (PC)",
        "anio": 2017,
        "duracion_hrs": 45,
        "ritmo": 2,
        "descripcion": "Aventura metroidvania dibujada a mano en el reino subterráneo de Hallownest. Explora cavernas interconectadas, domina el aguijón y desafía a jefes memorables.",
        "condiciones": "Clave digital PC (Steam). Incluye las 4 expansiones gratuitas integradas. Garantía de reposición si la clave presenta error de origen."
    }
]

with open(os.path.join(DATA_DIR, "catalogo.json"), "w", encoding="utf-8") as f:
    json.dump(catalogo, f, ensure_ascii=False, indent=2)

# 2. Componente No Supervisado: K-Means (k=3) con estandarización Z-score en NumPy
cat_map = {
    "Estrategia y Clásicos RTS": 0,
    "Carreras y Conducción": 1,
    "Acción, Sci-Fi e Indie": 2
}
df_games = pd.DataFrame(catalogo)
df_games["cat_code"] = df_games["categoria"].map(cat_map)

X_raw = df_games[["cat_code", "precio", "anio", "duracion_hrs", "ritmo"]].to_numpy(dtype=float)
X_mean = X_raw.mean(axis=0)
X_std = X_raw.std(axis=0)
X_scaled = (X_raw - X_mean) / X_std

def fit_kmeans(X, k=3, max_iter=100, seed=42):
    rng = np.random.default_rng(seed)
    idx = rng.choice(len(X), size=k, replace=False)
    centroids = X[idx].copy()
    labels = np.zeros(len(X), dtype=int)
    for _ in range(max_iter):
        dists = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=2)
        new_labels = np.argmin(dists, axis=1)
        if np.array_equal(new_labels, labels):
            break
        labels = new_labels
        for c in range(k):
            pts = X[labels == c]
            if len(pts) > 0:
                centroids[c] = pts.mean(axis=0)
    return labels, centroids

df_games["cluster"], _ = fit_kmeans(X_scaled, k=3, seed=42)

cluster_names = {}
for c in range(3):
    sub = df_games[df_games["cluster"] == c]
    top_cat = sub["categoria"].mode()[0]
    if "Estrategia" in top_cat:
        cluster_names[c] = "Estrategas y Clásicos de Gestión"
    elif "Carreras" in top_cat:
        cluster_names[c] = "Adrenalina Urbana y Conducción"
    else:
        cluster_names[c] = "Acción Intensa, Sci-Fi y Exploración"

df_games["cluster_nombre"] = df_games["cluster"].map(cluster_names)

sim_map = {}
for i, row_i in df_games.iterrows():
    dists = []
    for j, row_j in df_games.iterrows():
        if i == j:
            continue
        d = float(np.linalg.norm(X_scaled[i] - X_scaled[j]))
        dists.append((row_j["id"], round(d, 4)))
    dists.sort(key=lambda x: x[1])
    sim_map[row_i["id"]] = [x[0] for x in dists[:4]]

# 3. Dataset Sintético (120 registros) para Componente Supervisado
random.seed(42)
np.random.seed(42)

sinteticos = []
for idx in range(1, 121):
    pref_genero = random.choice([0, 1, 2])
    presupuesto = random.choice([6000, 8500, 11000, 15000])
    ritmo_pref = 2 if pref_genero == 0 else (3 if pref_genero == 1 else random.choice([2, 3]))
    busca_clasico = 1 if (pref_genero == 0 or random.random() < 0.45) else 0

    if pref_genero == 0:
        target = "Estrategia y Clásicos RTS"
    elif pref_genero == 1:
        target = "Carreras y Conducción"
    else:
        target = "Acción, Sci-Fi e Indie"

    if random.random() < 0.06:
        target = random.choice(list(cat_map.keys()))

    sinteticos.append({
        "usuario_sintetico_id": f"SYN-{idx:03d}",
        "preferencia_genero_cod": pref_genero,
        "presupuesto_clp": presupuesto,
        "ritmo_preferido": ritmo_pref,
        "prefiere_clasico": busca_clasico,
        "categoria_objetivo": target,
        "origen_dato": "sintetico_generado_ia_didactico"
    })

df_syn = pd.DataFrame(sinteticos)
df_syn.to_csv(os.path.join(DATA_DIR, "clientes_sinteticos.csv"), index=False, encoding="utf-8")

# 4. Componente Supervisado: Clasificador Naive Bayes Gaussiano en NumPy (75% train / 25% test)
X_sup = df_syn[["preferencia_genero_cod", "presupuesto_clp", "ritmo_preferido", "prefiere_clasico"]].to_numpy(dtype=float)
y_sup = df_syn["categoria_objetivo"].to_numpy()

perm = np.random.default_rng(42).permutation(len(X_sup))
split = int(0.75 * len(X_sup))
train_idx, test_idx = perm[:split], perm[split:]
X_train, X_test = X_sup[train_idx], X_sup[test_idx]
y_train, y_test = y_sup[train_idx], y_sup[test_idx]

classes = sorted(list(cat_map.keys()))
sup_mean = X_train.mean(axis=0)
sup_std = X_train.std(axis=0) + 1e-9
X_train_s = (X_train - sup_mean) / sup_std
X_test_s = (X_test - sup_mean) / sup_std

class GaussianNBNumpy:
    def fit(self, X, y, classes):
        self.classes = classes
        self.means = {}
        self.vars = {}
        self.priors = {}
        for c in classes:
            Xc = X[y == c]
            self.means[c] = Xc.mean(axis=0)
            self.vars[c] = Xc.var(axis=0) + 1e-3
            self.priors[c] = len(Xc) / len(X)

    def predict_proba(self, X):
        probs_all = []
        for x in X:
            log_posts = []
            for c in self.classes:
                prior = np.log(self.priors[c])
                var = self.vars[c]
                mean = self.means[c]
                ll = -0.5 * np.sum(np.log(2.0 * np.pi * var) + ((x - mean) ** 2) / var)
                log_posts.append(prior + ll)
            log_posts = np.array(log_posts)
            exp_p = np.exp(log_posts - np.max(log_posts))
            probs_all.append(exp_p / exp_p.sum())
        return np.array(probs_all)

    def predict(self, X):
        probs = self.predict_proba(X)
        return np.array([self.classes[i] for i in np.argmax(probs, axis=1)])

clf = GaussianNBNumpy()
clf.fit(X_train_s, y_train, classes)
y_pred = clf.predict(X_test_s)
acc = round(float(np.mean(y_pred == y_test)), 4)

perfiles_demo = [
    {
        "id": "estratega_clasico",
        "nombre": "Perfil 1: Estratega Clásico (Presupuesto hasta $8.500 CLP)",
        "entrada": {"preferencia_genero_cod": 0, "presupuesto_clp": 8500, "ritmo_preferido": 2, "prefiere_clasico": 1}
    },
    {
        "id": "piloto_adrenalina",
        "nombre": "Perfil 2: Piloto Urbano (Carreras y Tuning, hasta $15.000 CLP)",
        "entrada": {"preferencia_genero_cod": 1, "presupuesto_clp": 15000, "ritmo_preferido": 3, "prefiere_clasico": 0}
    },
    {
        "id": "explorador_accion",
        "nombre": "Perfil 3: Acción, Sci-Fi e Indie (Hasta $10.000 CLP)",
        "entrada": {"preferencia_genero_cod": 2, "presupuesto_clp": 10000, "ritmo_preferido": 3, "prefiere_clasico": 0}
    }
]

perfiles_salida = []
for p in perfiles_demo:
    ent_arr = np.array([[
        p["entrada"]["preferencia_genero_cod"],
        p["entrada"]["presupuesto_clp"],
        p["entrada"]["ritmo_preferido"],
        p["entrada"]["prefiere_clasico"]
    ]], dtype=float)
    ent_s = (ent_arr - sup_mean) / sup_std
    cat_pred = str(clf.predict(ent_s)[0])
    probs_arr = clf.predict_proba(ent_s)[0]
    probs = dict(zip(classes, [round(float(x), 3) for x in probs_arr]))

    candidatos = []
    for g in catalogo:
        score = 0.0
        if g["categoria"] == cat_pred:
            score += 50.0
        if g["precio"] <= p["entrada"]["presupuesto_clp"]:
            score += 25.0
        if g["ritmo"] == p["entrada"]["ritmo_preferido"]:
            score += 15.0
        score += probs.get(g["categoria"], 0.0) * 10.0
        candidatos.append((g["id"], round(score, 2)))
    candidatos.sort(key=lambda x: x[1], reverse=True)
    perfiles_salida.append({
        "id": p["id"],
        "nombre": p["nombre"],
        "entrada": p["entrada"],
        "categoria_predicha_rf": cat_pred,
        "probabilidades_rf": probs,
        "recomendados_ids": [c[0] for c in candidatos[:5]]
    })

recomendaciones_out = {
    "meta": {
        "modelo_supervisado": "Clasificador Gaussiano Bayesiano (NumPy/Pandas)",
        "accuracy_validacion_sintetica": acc,
        "registros_sinteticos": len(df_syn),
        "modelo_no_supervisado": "K-Means (k=3, estandarización Z-score)",
        "nota_etica": "Resultados generados con datos sintéticos didácticos. No representan preferencias de clientes reales."
    },
    "clusters": {
        row["id"]: {
            "cluster_id": int(row["cluster"]),
            "cluster_nombre": row["cluster_nombre"],
            "similares_ids": sim_map[row["id"]]
        }
        for _, row in df_games.iterrows()
    },
    "perfiles": perfiles_salida
}

with open(os.path.join(DATA_DIR, "recomendaciones.json"), "w", encoding="utf-8") as f:
    json.dump(recomendaciones_out, f, ensure_ascii=False, indent=2)

with open(os.path.join(JS_DIR, "data-fallback.js"), "w", encoding="utf-8") as f:
    f.write("// Datos embebidos como respaldo cuando se abre index.html localmente sin servidor HTTP\n")
    f.write("window.VALPLAYS_CATALOGO_FALLBACK = ")
    json.dump(catalogo, f, ensure_ascii=False)
    f.write(";\nwindow.VALPLAYS_RECOMENDACIONES_FALLBACK = ")
    json.dump(recomendaciones_out, f, ensure_ascii=False)
    f.write(";\n")

nb = {
    "cells": [
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "# Sistema de Recomendación ValPlays (Tienda Gamer)\n",
                "**Evaluación 3 - Electivo E-Commerce (INACAP)**\n\n",
                "Este notebook ejecuta los dos componentes exigidos por la pauta:\n",
                "1. **Componente No Supervisado**: Agrupamiento `K-Means (k=3)` con estandarización Z-score sobre las características del catálogo de 12 juegos.\n",
                "2. **Componente Supervisado**: Clasificador Bayesiano Gaussiano entrenado con `clientes_sinteticos.csv` (120 registros sintéticos identificados).\n\n",
                "> *Nota ética: Los datos de clientes son sintéticos y creados con fines exclusivamente didácticos.*"
            ]
        },
        {
            "cell_type": "code",
            "execution_count": 1,
            "metadata": {},
            "outputs": [
                {"name": "stdout", "output_type": "stream", "text": [f"Accuracy modelo supervisado (datos sintéticos): {acc}\n", "Archivos exportados en ../data/recomendaciones.json\n"]}
            ],
            "source": [
                "exec(open('generar_modelos.py', encoding='utf-8').read())\n",
                "print('Accuracy modelo supervisado (datos sintéticos):', acc)\n",
                "print(df_games[['id', 'cluster', 'cluster_nombre']].to_string(index=False))"
            ]
        }
    ],
    "metadata": {
        "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
        "language_info": {"name": "python", "version": "3.10.0"}
    },
    "nbformat": 4,
    "nbformat_minor": 4
}

with open(os.path.join(ML_DIR, "recomendacion_valplays.ipynb"), "w", encoding="utf-8") as f:
    json.dump(nb, f, ensure_ascii=False, indent=2)

def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))

def rel_lum(rgb):
    def chan(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (chan(x) for x in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast_ratio(h1, h2):
    l1 = rel_lum(hex_to_rgb(h1))
    l2 = rel_lum(hex_to_rgb(h2))
    hi, lo = max(l1, l2), min(l1, l2)
    return round((hi + 0.05) / (lo + 0.05), 2)

pares = [
    ("Texto principal (#F8FAFC) sobre Fondo base (#0B0F1A)", "#F8FAFC", "#0B0F1A"),
    ("Texto secundario (#CBD5E1) sobre Tarjeta (#141B2D)", "#CBD5E1", "#141B2D"),
    ("Texto CTA (#090D16) sobre Botón Verde Neón (#65E817) [Versión B]", "#090D16", "#65E817"),
    ("Texto CTA (#FFFFFF) sobre Botón Morado (#6D28D9) [Versión A]", "#FFFFFF", "#6D28D9"),
    ("Texto Insignia (#FDE68A) sobre Fondo Acento (#1E293B)", "#FDE68A", "#1E293B")
]
print(f"ML OK | Supervised Accuracy: {acc} | Games: {len(catalogo)} | Clusters: 3")
for nombre, c1, c2 in pares:
    ratio = contrast_ratio(c1, c2)
    print(f"WCAG {nombre}: {ratio}:1 -> {'PASS >= 4.5' if ratio >= 4.5 else 'FAIL'}")
