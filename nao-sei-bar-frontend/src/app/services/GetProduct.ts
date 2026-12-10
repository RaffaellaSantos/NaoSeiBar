import axios from "axios";
import { API_URL_GESTOR } from "../constants/Constants";
import { Product } from "../interfaces/ProductInterface";

const TAMANHO_PAGINA = 100;

// A API é paginada (10 itens por padrão). A tela lista todo o estoque, então
// busca página a página até receber uma página incompleta.
// Erros de rede ou da API são propagados para a tela tratar.
export const getProducts = async (): Promise<Product[]> => {
  const produtos: Product[] = [];
  for (let pagina = 1; ; pagina++) {
    const response = await axios.get(`${API_URL_GESTOR}/ListarProdutos`, {
      params: { PageNumber: pagina, PageSize: TAMANHO_PAGINA },
    });
    const itens: Product[] = response.data?.items ?? [];
    produtos.push(...itens);
    if (itens.length < TAMANHO_PAGINA) return produtos;
  }
};
