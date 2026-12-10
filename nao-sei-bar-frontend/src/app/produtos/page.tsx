"use client";

import GenericTable, { Column } from "../components/genericTable";
import Navbar from "../components/navbar";
import { useCallback, useEffect, useMemo, useState } from "react";
import RegisterProductPopup from "../components/popups/RegisterProductPopup";
import { Product } from "../interfaces/ProductInterface";
import { getProducts } from "../services/GetProduct";

export default function ProductPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [busca, setBusca] = useState("");
  const [erroAoCarregar, setErroAoCarregar] = useState(false);
  const columns: Column[] = [
    { id: "id", label: "ID", align: "left" },
    { id: "nome", label: "Nome", align: "right" },
    { id: "tipo", label: "Tipo", align: "right" },
    { id: "quantidade", label: "Quantidade", align: "right" },
  ];

  const carregarProdutos = useCallback(async () => {
    try {
      setProducts(await getProducts());
      setErroAoCarregar(false);
    } catch (err) {
      // API fora do ar: a tela continua utilizável, com a tabela vazia e o aviso.
      console.error(err);
      setProducts([]);
      setErroAoCarregar(true);
    }
  }, []);

  useEffect(() => {
    carregarProdutos();
  }, [carregarProdutos]);

  const rows = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return products;
    return products.filter((p) => (p.nome ?? "").toLocaleLowerCase("pt-BR").includes(termo));
  }, [products, busca]);

  const mensagemTabelaVazia = erroAoCarregar
    ? undefined
    : busca.trim()
      ? "Nenhum produto encontrado."
      : "Nenhum produto cadastrado.";

  const handleRegisterButton = () => {
    setIsOpen(true);
  };

  // Import the functions you need from the SDKs you need

  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyApZJsy9egUaQ8FkKT-cC6W7p81FzU3cFs",
    authDomain: "nao-sei-bar.firebaseapp.com",
    projectId: "nao-sei-bar",
    storageBucket: "nao-sei-bar.firebasestorage.app",
    messagingSenderId: "963043144738",
    appId: "1:963043144738:web:1d1ed7f25402e1e92b067b",
    measurementId: "G-XLJ4Q7TQRX",
  };

  // Initialize Firebase

  return (
    <>
      <Navbar />
      <div className="px-24">
        <h1 className="py-7">Produtos</h1>
        {erroAoCarregar && (
          <div data-cy="erro-produtos" role="alert" className="mb-4 flex items-center gap-4 text-red-700">
            <span>Não foi possível carregar os produtos.</span>
            <button className="underline" onClick={carregarProdutos}>
              Tentar novamente
            </button>
          </div>
        )}
        <div>
          <GenericTable
            columns={columns}
            rows={rows}
            onClick={handleRegisterButton}
            searchValue={busca}
            onSearchChange={setBusca}
            emptyMessage={mensagemTabelaVazia}
          />
        </div>
      </div>
      {isOpen && (
        <RegisterProductPopup onClose={() => setIsOpen(false)} onCadastrado={carregarProdutos} />
      )}
    </>
  );
}
