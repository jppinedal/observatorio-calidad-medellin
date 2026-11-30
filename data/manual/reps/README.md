# Exportaciones manuales del REPS

Los servicios habilitados (urgencias, hospitalización, UCI) y las camas por sede solo están
en el [portal del REPS](https://prestadores.minsalud.gov.co/habilitacion/), detrás de un
inicio de sesión. El ETL no lo hace.

Si descarga esos archivos, déjelos en esta carpeta:

1. En el portal, entre a **Registro actual**.
2. En **Servicios** y en **Capacidad**, filtre departamento Antioquia y municipio Medellín.
3. Exporte a texto y guarde aquí los archivos sin modificarlos.

Estado actual: el ETL **detecta** los archivos y avisa, pero **todavía no los lee**, porque
no se conoce su formato. Con el primer archivo se escribe el lector.

Pueden traer correos y teléfonos: esta carpeta está excluida del repositorio.
