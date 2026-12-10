import { Product, RegisterProduct } from "@/app/interfaces/ProductInterface";
import { mensagemDeErroDaApi, registerProduct } from "@/app/services/RegisterProduct";
import { ChangeEvent, useState } from "react";

const MENSAGEM_SUCESSO = "Produto cadastrado";
const MENSAGEM_CAMPOS_OBRIGATORIOS = "Ainda há campos obrigatórios para serem preenchidos.";
const MENSAGEM_ERRO_PADRAO = "Não foi possível cadastrar o produto.";

// Os campos numéricos ficam como texto enquanto o usuário digita: assim um
// campo vazio continua vazio (e é tratado como não preenchido) em vez de virar 0.
type FormularioProduto = {
  nome: string;
  tipo: string;
  valorVenda: string;
  marca: string;
  quantidade: string;
  validade: string;
};

type CampoObrigatorio = "nome" | "valorVenda" | "marca" | "quantidade" | "validade";
const CAMPOS_OBRIGATORIOS: CampoObrigatorio[] = [
  "nome",
  "valorVenda",
  "marca",
  "quantidade",
  "validade",
];

const FORMULARIO_INICIAL: FormularioProduto = {
  nome: "",
  tipo: "NaoAlcoolico",
  valorVenda: "",
  marca: "",
  quantidade: "",
  validade: "",
};

interface RegisterProductPopupProps {
  onClose: () => void;
  onCadastrado?: (produto: Product) => void;
}

export default function RegisterProductPopup({ onClose, onCadastrado }: RegisterProductPopupProps) {
  const [form, setForm] = useState<FormularioProduto>(FORMULARIO_INICIAL);
  const [faltando, setFaltando] = useState<CampoObrigatorio[]>([]);
  const [enviando, setEnviando] = useState(false);

  const handleChangeInput = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = event.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
    setFaltando((atual) => atual.filter((campo) => campo !== name));
  };

  const handleClickOutside = (event: React.MouseEvent) => {
    const alvo = event.target as HTMLElement;
    if (alvo && alvo.classList.contains("modal-background")) {
      onClose();
    }
  };

  const handleRegisterProduct = async () => {
    const vazios = CAMPOS_OBRIGATORIOS.filter((campo) => !form[campo].trim());
    setFaltando(vazios);
    if (vazios.length > 0) {
      alert(MENSAGEM_CAMPOS_OBRIGATORIOS);
      return;
    }

    const produto: RegisterProduct = {
      nome: form.nome.trim(),
      tipo: form.tipo,
      valorVenda: Number(form.valorVenda),
      marca: form.marca.trim(),
      quantidade: Number(form.quantidade),
      validade: form.validade,
    };

    setEnviando(true);
    try {
      const cadastrado = await registerProduct(produto);
      alert(MENSAGEM_SUCESSO);
      onCadastrado?.(cadastrado);
      onClose();
    } catch (err) {
      console.error(err);
      alert(mensagemDeErroDaApi(err, MENSAGEM_ERRO_PADRAO));
    } finally {
      setEnviando(false);
    }
  };

  const classeCampo = (campo: CampoObrigatorio) =>
    `mb-4 p-2 rounded ${faltando.includes(campo) ? "border-2 border-red-600" : ""}`;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 modal-background"
      onClick={handleClickOutside} // Fecha ao clicar fora do modal
    >
      <div data-cy="modal-cadastro-produto" className="bg-[#FBFBE2] rounded-lg shadow-lg w-[400px] h-3/5 p-6 relative flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Previne que o clique dentro do modal feche ele */}
        <h1 className="py-5 text-2xl">Cadastrar produto</h1>

        <p>Nome</p>
        <input data-cy="produto-nome" type="text" name="nome" onChange={handleChangeInput} value={form.nome} aria-invalid={faltando.includes("nome")} className={classeCampo("nome")} />

        <p>Tipo</p>
        <select
          data-cy="produto-tipo"
          name="tipo"
          value={form.tipo}
          onChange={handleChangeInput}
          className="mb-4 p-2 rounded"
        >
          <option value="Cerveja">Cerveja</option>
          <option value="Cachaca">Cachaça</option>
          <option value="Vinho">Vinho</option>
          <option value="Vodka">Vodka</option>
          <option value="Gin">Gin</option>
          <option value="Rum">Rum</option>
          <option value="Whisky">Whisky</option>
          <option value="NaoAlcoolico">NaoAlcoolico</option>
        </select>

        <p>Valor</p>
        <input
          data-cy="produto-valor"
          type="number"
          name="valorVenda"
          onChange={handleChangeInput}
          value={form.valorVenda}
          aria-invalid={faltando.includes("valorVenda")}
          className={classeCampo("valorVenda")}
        />

        <p>Marca</p>
        <input data-cy="produto-marca" type="text" name="marca" onChange={handleChangeInput} value={form.marca} aria-invalid={faltando.includes("marca")} className={classeCampo("marca")} />

        <p>Quantidade</p>
        <input
          data-cy="produto-quantidade"
          type="number"
          name="quantidade"
          onChange={handleChangeInput}
          value={form.quantidade}
          aria-invalid={faltando.includes("quantidade")}
          className={classeCampo("quantidade")}
        />

        <p>Data de Validade</p>
        <input
          data-cy="produto-validade"
          type="date"
          name="validade"
          onChange={handleChangeInput}
          value={form.validade}
          aria-invalid={faltando.includes("validade")}
          className={classeCampo("validade")}
        />

        <button
          data-cy="salvar-produto"
          className="bg-foreground text-background rounded-xl p-2 mt-4"
          onClick={handleRegisterProduct}
          disabled={enviando}
        >
          Cadastrar produto
        </button>
      </div>
    </div>
  );
}
