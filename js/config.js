/* =========================================================
   CONFIGURACIÓN GENERAL DEL PORTAL ALCHISA
   Aquí cambias fotos, datos de contacto y la conexión a Supabase
   sin tener que tocar el resto del código.
   ========================================================= */

window.ALCHISA_CONFIG = {
  // --- Conexión a Supabase (la llena quien haga la base de datos) ---
  // Mientras USAR_DATOS_DE_EJEMPLO sea true, el portal funciona con datos falsos
  // para que se pueda ver y probar el diseño.
  USAR_DATOS_DE_EJEMPLO: true,
  SUPABASE_URL: "",       // ej. "https://xxxxxxxx.supabase.co"
  SUPABASE_ANON_KEY: "",  // la clave pública (anon / publishable)

  // --- Datos de contacto (aparecen en el pie de página) ---
  CONTACTO: {
    telefono: "+52 (614) 192 6025",
    correo: "resultados@alchisa.com.mx",
    horario: "Lun a Vie: 8:00 – 18:00 h · Sáb: 9:00 – 13:00 h",
    direccion: "Av. Tecnológico 4200, Col. Industrial, Chihuahua, Chih.",
    whatsapp: "#",
    facebook: "#",
    linkedin: "#",
    // Enlace de Google Maps para el botón "Cómo llegar"
    mapa: "https://maps.google.com/?q=Av.+Tecnol%C3%B3gico+4200+Chihuahua"
  },

  // --- Fotos ---
  // Por ahora usan las imágenes que generó Stitch. Para usar fotos propias,
  // guárdalas en la carpeta img/ y cambia la ruta, por ejemplo: "img/hero.jpg".
  // Si una foto no carga, se ve un fondo azul/dorado en su lugar (no se rompe el diseño).
  FOTOS: {
    hero: "https://lh3.googleusercontent.com/aida/ALJJyrBeYVQaAY4OnYkmQ3NUfmVBD_TNq0OG5USEHARZRTuuS-czd_XG1WofLBNUIsEQ6vgO6YS6mHap6BmjLAnh7In9O9dCUQDWACdOgBI50GZrLXMeE93io1FQ-N7h7k83VipH0Fotesib3kZidp76DQDovVRNfKYXEJ9-sRJ8hmwKLkzhiOvaFwWgsiUIVnL4OhfbVrf8t-teg3aLEsoYrjq1JEMVyl3Av-sODsSx4GbqCzbeYcyNXktrZFp6",
    frascos: "https://lh3.googleusercontent.com/aida/ALJJyrBB_yMmCgFtWt68qApf_JlSP4fv-re8hSxxTO5g0Ms7LNnol0IdAp3Q27uKyiQ63drBpYvlcPbJO6TAT3O7gHxeGHyWXc_WY3rQwwMByyLvG5QC611q_d7nUMJ6iqxW4_JK8cgJugJxPssqAQqn0v18s8RwCnkm7mCDMnhgZkYC5YA3RyD9nEBOx_nnspbFL7AvP3Uu3AFvnfySsfinkbd54xXv68PrppGgPk4zlyuZzrZwDOQJ4CS-64RKiSjBuk3D0g",
    tubo: "https://lh3.googleusercontent.com/aida/ALJJyrA8haoo7Byuaq9r_ui0uz9bMY-rXWTFFTlefLJ64gpwucVBFl8apXmnnL3XeCIXaoDLj6YMM09QPV9mCk25iJ6EyPZQoad914BQoj6INvqIWRS_Id8rQUVvNd8T8PFxbUjrvfv4nNvAmaWr6iSaO6scScT9HFhgykrBbHEY8Y9wHarNYio-4HU7mvZJZoSOHEgTQdcOLvTTyj796kttI5uLbqOdYMMJVgjw7Liqfo4QF25MIqw5z75RHWVezLa2",
    maquinaria: "https://lh3.googleusercontent.com/aida/ALJJyrDLsZgrDGbpz9RRmWGZaAifMF9PZW5-zaxgqI0ouAs5fJiickqch_mnDkXSk6ZGpIrYHZZPLPK2lZwWi7haDRJxknvzaWx5lWgIdDeWgjqDghAx3hEhJmkuk3fci6rZXVeCqK4m4pv79ufruBSJCXrVR_tLkt_4NW1-XdYe9zCW792Zchiktf8xm92qt52sLUn4uUHtje7tABQT87-lbIxgf8nc9n6PDcD53Ry1e14IWXdqPe8FiaqYbJhzG-aQ3e43UQE",
    planta: "https://lh3.googleusercontent.com/aida/ALJJyrCxr6yv9AwqJhu_sXBe6CuQfutCtxUrVfkFtTkYvPn-ZpYAFFhx4d3qOPy3b3k6ctU-UbUqqup5evamcuQc8rsLMkVfngnu-wk-Y0lExrnuiLgTpgMljwN4neZn-vcsHJv-iODDTgFB7DjA-Uws28M2bRFZjNb-zq5HC8q8m4tIwWI6Ag5iWWY1uxRQ8HJJD-HaNWkXyrrhn70PcAQfX1D88IO27Psa1vUFgtk4e1jlnT0km4iyzI4tRBPYppZS-qPE_Vng",
    engranes: "https://lh3.googleusercontent.com/aida/ALJJyrAzZcS3562WibRHZ72WSo_TwNjM8aiW9rGjL-j0jyG7PGsjNXjktO9DLH8-QCSWv0IYBfldt1IKQ9s1CczRR7zbY2iHTn0ytqnOu0n3vvH9K13xHcC95Ff9M_EtcUMWGo1nlljot9rf9VBu3fedt0RPz90LPG_dRRMGLCBx2Tki3JaJ2ZVQLEBkwAfrZ9-GKrda27iH4mI0YVJv2nLmZTglm53bYKM157jiCLK3canBLhLYqW8wBgMjMDmB8mhgMurpq3ilx6cY",
    login: "https://lh3.googleusercontent.com/aida/ALJJyrD4ViV9sW_IlMS8xkdtNEFTEVWKJVkKZY4cALjNHkndpuRAZcZ9e2ABXRUZi9MhSWWmLoreGdrnQidQwgYqyqqSno733SBZwpiIW0tgMx-eH0uQu56jOW2coYU5NmWWyL4IPZ1tGeFqlc-9zQ6aXVgk8W7JVxbEyTTcmEEiAfl2zRY48IMDmHYN3-YX3RYaY1lyHAL0K6g08bhFK81EXbXxxvRlNyZzzky55UBlUy6bGjeF5lFhwVwzqH6l",
    excavadora: "https://lh3.googleusercontent.com/aida/ALJJyrDKrzLquefjx46AFNVuJhTgT_hWw-KiFgiqxEKjnylWCOSGyOvyjl9VCqTbZomxFiV9yrBLxE659C1tsNcuJvJVg94WU3ouvBxw4yq6beRIfK_cE5CnmIwIhy_UXap-ClMaS5hUeM-h7bttFtkW3WEKONhHIqK4mRsf80QguK_RtLlCnzVQ1-oT_PFWOgDOEM3i-cQoU6ytT1EaKdSKv9wC11O8J1Im4XDvyfYJ7sq61bQQH6U0EZyh2a4Q"
  }
};
