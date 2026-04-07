
import pool from "../config/config.js";
import format from "pg-format";

/* -------------------- HATEOAS -------------------- */
export const prepararHATEOAS = (inventario) => {
  if (!Array.isArray(inventario) || inventario.length === 0) {
    return {
      totalJoyas: 0,
      stockTotal: 0,
      results: [],
    };
  }

  const results = inventario.map((m) => ({
    name: m.nombre,
    categoria: m.categoria,
    metal: m.metal,
    precio: m.precio,
    href: `/joyas/${m.id}`,
  }));

  return {
    totalJoyas: Number(inventario[0].total_joyas),
    stockTotal: Number(inventario[0].total_stock),
    results,
  };
};

/* -------------------- GET /joyas -------------------- */
export const ObtenerTodasJoyas = async (
  limits = 10,
  page = 1,
  order_by = "id_ASC"
) => {
  limits = Number(limits);
  page = Number(page);

  const camposValidos = ["id", "nombre", "precio", "stock"];
  const direccionesValidas = ["ASC", "DESC"];

  const [campo, direccion] = order_by.split("_");

  if (
    !camposValidos.includes(campo) ||
    !direccionesValidas.includes(direccion)
  ) {
    throw new Error("Parámetro order_by inválido");
  }

  const offset = (page - 1) * limits;

  const query = `
    SELECT
      COUNT(*) OVER() AS total_joyas,
      COALESCE(SUM(stock) OVER(), 0) AS total_stock,
      id, nombre, categoria, metal, precio, stock
    FROM inventario
    ORDER BY ${campo} ${direccion}
    LIMIT $1 OFFSET $2;
  `;

  const { rows } = await pool.query(query, [limits, offset]);
  return rows;
};

/* -------------------- GET /joyas/limit -------------------- */
export const Obtenerjoyaslimitadas = async ({
  limits = 5,
  order_by = "id_ASC",
  page = 1,
}) => {
  limits = Number(limits);
  page = Number(page);

  const camposValidos = ["id", "nombre", "precio", "stock"];
  const direccionesValidas = ["ASC", "DESC"];

  const [campo, direccion] = order_by.split("_");

  if (
    !camposValidos.includes(campo) ||
    !direccionesValidas.includes(direccion)
  ) {
    throw new Error("Parámetro order_by inválido");
  }

  const offset = (page - 1) * limits;

  const query = format(
    `
    SELECT id, nombre, stock
    FROM inventario
    ORDER BY %s %s
    LIMIT %s OFFSET %s;
  `,
    campo,
    direccion,
    limits,
    offset
  );

  const { rows } = await pool.query(query);
  return rows;
};

/* -------------------- GET /joyas/filtros -------------------- */
export const filtrarjoyas = async ({
  precio_min,
  precio_max,
  categoria,
  metal,
}) => {
  const filtros = [];
  const values = [];

  const agregarFiltro = (campo, operador, valor) => {
    if (valor !== undefined && valor !== null) {
      values.push(valor);
      filtros.push(`${campo} ${operador} $${values.length}`);
    }
  };

  agregarFiltro("precio", ">=", precio_min);
  agregarFiltro("precio", "<=", precio_max);
  agregarFiltro("categoria", "=", categoria);
  agregarFiltro("metal", "=", metal);

  let consulta = "SELECT * FROM inventario";
  if (filtros.length > 0) {
    consulta += ` WHERE ${filtros.join(" AND ")}`;
  }

  const { rows } = await pool.query(consulta, values);
  return rows;
};
