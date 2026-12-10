"use client";

import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useState } from "react";

// Tipos para as colunas e linhas
export type Column = {
  id: string;
  label: string;
  align?: "left" | "right" | "center";
};

type RowData = {
  id: number;
  nome: string;
  tipo: string;
  valorCompra: number;
  valorVenda: number;
  marca: string;
  quantidade: number;
  validade: string;
  lote: {
    id: number;
    dataFornecimento: string;
    descricao: string;
    valorTotal: number;
    fornecedor: string | null;
  };
  dataEntrada: string;
};

interface CollapsibleTableProps {
  columns: Column[];
  rows: RowData[];
  onEdit?: (row: RowData) => void;
  onDelete?: (row: RowData) => void;
  onClick: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  emptyMessage?: string;
}

// Função para criar a linha
function Row(props: {
  row: RowData;
  columns: Column[];
  onEdit?: (row: RowData) => void;
  onDelete?: (row: RowData) => void;
}) {
  const { row, columns, onEdit, onDelete } = props;
  const [open, setOpen] = useState<boolean>(false);

  return (
    <>
      <TableRow data-cy="linha-produto" sx={{ "& > *": { borderBottom: "unset" } }}>
        {/* Colunas da tabela */}
        {columns.map((column, index) => (
          <TableCell key={index} data-cy={`celula-${column.id}`} align={column.align || "left"}>
            {column.id === "validade"
              ? new Date(row.validade).toLocaleDateString()
              : String(row[column.id as keyof RowData] ?? "")}
          </TableCell>
        ))}

        {/* Ícones de dropdown, editar e excluir na última célula (coluna final) */}
        <TableCell align="right">
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
            {/* Botões de editar e excluir */}
            <IconButton
              aria-label="edit"
              size="small"
              onClick={() => onEdit?.(row)} // Chama a função de edição
            >
              <EditIcon />
            </IconButton>
            <IconButton
              aria-label="delete"
              size="small"
              onClick={() => onDelete?.(row)} // Chama a função de exclusão
            >
              <DeleteIcon />
            </IconButton>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </Box>
        </TableCell>
      </TableRow>

      {/* Detalhes colapsáveis */}
      <TableRow>
        <TableCell
          style={{ paddingBottom: 0, paddingTop: 0 }}
          colSpan={columns.length + 1}
        >
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box data-cy="detalhe-lote" sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div">
                Lote Detalhado
              </Typography>
              <Table size="small" aria-label="lote details">
                <TableHead>
                  <TableRow>
                    <TableCell>ID do Lote</TableCell>
                    <TableCell>Valor de Compra</TableCell>
                    <TableCell>Fornecedor</TableCell>
                    <TableCell>Marca</TableCell>
                    <TableCell>Data de Validade</TableCell>
                    <TableCell>Data de Entrada</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>{row.lote.id}</TableCell>
                    <TableCell>{row.valorCompra}</TableCell>
                    <TableCell>{row.lote.fornecedor ?? "Não informado"}</TableCell>
                    <TableCell>{row.marca}</TableCell>
                    <TableCell>{new Date(row.validade).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(row.dataEntrada).toLocaleDateString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

// Componente da Tabela Colapsável
const CollapsibleTable = ({
  columns,
  rows,
  onEdit,
  onDelete,
  onClick,
  searchValue,
  onSearchChange,
  emptyMessage,
}: CollapsibleTableProps) => {
  return (
    <TableContainer component={Paper}>
      <div className="flex justify-end gap-8 h-10 my-6 px-5">
        <input
          data-cy="busca-produtos"
          type="search"
          placeholder="Buscar por nome"
          aria-label="Buscar produto por nome"
          className="w-1/4 bg-background rounded-xl px-3"
          value={searchValue ?? ""}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
        <button data-cy="abrir-cadastro-produto" className="bg-foreground text-background rounded-xl" onClick={onClick}>
          Cadastrar produto
        </button>
      </div>
      <Table data-cy="tabela-produtos" aria-label="collapsible table">
        <TableHead>
          <TableRow>
            {/* Cabeçalhos de colunas */}
            {columns.map((column) => (
              <TableCell key={column.id} align={column.align}>
                {column.label}
              </TableCell>
            ))}
            {/* Coluna adicional para os ícones à direita */}
            <TableCell align="right"></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 && emptyMessage && (
            <TableRow>
              <TableCell data-cy="tabela-mensagem" colSpan={columns.length + 1} align="center">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <Row
              key={row.id}
              row={row}
              columns={columns}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default CollapsibleTable;
