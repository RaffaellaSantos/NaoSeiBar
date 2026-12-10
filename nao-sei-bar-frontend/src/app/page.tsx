"use client";

import Image from "next/image";
import Logo from "../../public/logo.svg";
import { useRouter } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import { API_URL } from "./constants/Constants";

const MENSAGEM_CAMPOS_OBRIGATORIOS = "Campos Obrigatórios para login";
const MENSAGEM_USUARIO_NAO_CADASTRADO = "Usuário não cadastrado.";
const MENSAGEM_LOGIN_INVALIDO = "Login inválido";
const MENSAGEM_FALHA_CONEXAO = "Não foi possível conectar ao servidor. Tente novamente.";

// A API de login responde 401 tanto para CPF inexistente quanto para senha
// incorreta ou conta inativa. Para exibir a mensagem certa (CT01-V1 e CT01-V2),
// a tela consulta se o CPF está cadastrado.
const cpfCadastrado = async (cpf: string): Promise<boolean> => {
  try {
    await axios.get(`${API_URL}/ListarFuncionarioPorCpf/${encodeURIComponent(cpf)}`);
    return true;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return false;
    // Sem confirmação de que o CPF não existe: mensagem genérica de login inválido.
    return true;
  }
};

export default function Login() {
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [camposInvalidos, setCamposInvalidos] = useState({ cpf: false, senha: false });
  const [enviando, setEnviando] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    const cpfInformado = cpf.trim();
    const faltando = { cpf: !cpfInformado, senha: !senha };
    setCamposInvalidos(faltando);
    if (faltando.cpf || faltando.senha) {
      alert(MENSAGEM_CAMPOS_OBRIGATORIOS);
      return;
    }

    setEnviando(true);
    try {
      const formData = new FormData();
      formData.append("Cpf", cpfInformado);
      formData.append("Senha", senha);

      const response = await axios.post(`${API_URL}/api/Login/login`, formData);

      if (response.data) {
        router.push("/produtos");
      }
    } catch (error) {
      console.error(error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        const cadastrado = await cpfCadastrado(cpfInformado);
        alert(cadastrado ? MENSAGEM_LOGIN_INVALIDO : MENSAGEM_USUARIO_NAO_CADASTRADO);
      } else {
        alert(MENSAGEM_FALHA_CONEXAO);
      }
    } finally {
      setEnviando(false);
    }
  };

  const classeCampo = (invalido: boolean) =>
    `m-6 ${invalido ? "border-2 border-red-600" : ""}`;

  return (
    <div className="flex h-[100vh]">
      <div className="bg-[#382C30] w-1/3 flex justify-center">
        <Image src={Logo} alt={"Logo"}></Image>
      </div>
      <form
        className="flex flex-col items-center justify-center w-2/3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin();
        }}
      >
        <h1 className="text-6xl p-24">LOGIN</h1>
        <input
          placeholder="CPF"
          data-cy="login-cpf"
          aria-invalid={camposInvalidos.cpf}
          required
          className={classeCampo(camposInvalidos.cpf)}
          onChange={(e) => {
            setCpf(e.target.value);
            setCamposInvalidos((atual) => ({ ...atual, cpf: false }));
          }}
        ></input>
        <input
          placeholder="Senha"
          data-cy="login-senha"
          type="password"
          aria-invalid={camposInvalidos.senha}
          required
          className={classeCampo(camposInvalidos.senha)}
          onChange={(e) => {
            setSenha(e.target.value);
            setCamposInvalidos((atual) => ({ ...atual, senha: false }));
          }}
        ></input>
        <button data-cy="login-entrar" type="submit" disabled={enviando}>
          Entrar
        </button>
      </form>
    </div>
  );
}
