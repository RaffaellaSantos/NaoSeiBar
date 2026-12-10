import axios from "axios";
import { API_URL_GESTOR } from "../constants/Constants";
import { Product, RegisterProduct } from "../interfaces/ProductInterface";

// Erros são propagados para a tela exibir a mensagem ao usuário.
export const registerProduct = async (product: RegisterProduct): Promise<Product> => {
  const response = await axios.post(`${API_URL_GESTOR}/CadastrarProduto`, product, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// Extrai a mensagem de erro de uma resposta da API: texto simples
// (BadRequest/Conflict com string) ou ProblemDetails de validação.
export const mensagemDeErroDaApi = (error: unknown, padrao: string): string => {
  if (!axios.isAxiosError(error) || !error.response) return padrao;
  const data = error.response.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data && typeof data === "object") {
    if (typeof data.message === "string") return data.message;
    if (data.errors && typeof data.errors === "object") {
      const mensagens = Object.values(data.errors as Record<string, string[]>).flat();
      if (mensagens.length) return mensagens.join("\n");
    }
  }
  return padrao;
};
