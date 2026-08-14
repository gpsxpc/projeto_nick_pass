import os
import string
import secrets
import tkinter as tk
from datetime import datetime
from typing import List

import customtkinter as ctk

class SafeIdentityGeneratorApp(ctk.CTk):
    """
    App com Interface Gráfica para Geração de Senhas Fortes e Nicknames Dinâmicos.
    Herda de customtkinter.CTk para estilo moderno e Dark Mode nativo.
    """

    def __init__(self) -> None:
        super().__init__()

        # Configurações da Janela Base
        self.title("Gerador Dinâmico de Identidades e Senhas Seguras")
        self.geometry("600x650")
        self.resizable(False, False)
        
        # Tema Escuro e cor de ênfase
        ctk.set_appearance_mode("dark")
        ctk.set_default_color_theme("blue")

        # Dicionário interno de palavras para geração de Nickname
        self.dict_words: List[str] = [
            "Cyber", "Ninja", "Ghost", "Void", "Shadow", "Neon",
            "Specter", "Quantum", "Vortex", "Nebula", "Dragon"
        ]

        self._create_variables()
        self._create_widgets()

    def _create_variables(self) -> None:
        """Inicializa as variáveis de controle (BooleanVar) de estado para os checkboxes."""
        self.var_lower = tk.BooleanVar(value=True)
        self.var_upper = tk.BooleanVar(value=True)
        self.var_digits = tk.BooleanVar(value=True)
        self.var_specials = tk.BooleanVar(value=False)

    def _create_widgets(self) -> None:
        """Contrói e posiciona todos os elementos de UI na janela."""
        # Configurar layout do grid principal
        self.grid_columnconfigure(0, weight=1)

        # 1. Cabeçalho
        self.lbl_title = ctk.CTkLabel(
            self, 
            text="🔒 Gerador de Credenciais SecSec", 
            font=ctk.CTkFont(size=24, weight="bold")
        )
        self.lbl_title.grid(row=0, column=0, padx=20, pady=(30, 20))

        # 2. Painel de Controles de Entropia (Checkboxes e Slider)
        self.frame_entropy = ctk.CTkFrame(self)
        self.frame_entropy.grid(row=1, column=0, padx=40, pady=10, sticky="ew")
        self.frame_entropy.grid_columnconfigure(0, weight=1)

        self.lbl_entropy = ctk.CTkLabel(
            self.frame_entropy, 
            text="Parâmetros de Entropia", 
            font=ctk.CTkFont(size=16, weight="bold")
        )
        self.lbl_entropy.grid(row=0, column=0, padx=20, pady=(15, 10), sticky="w")

        # Checkboxes
        self.chk_lower = ctk.CTkCheckBox(
            self.frame_entropy, 
            text="Apenas letras (Caixa Baixa)", 
            variable=self.var_lower
        )
        self.chk_lower.grid(row=1, column=0, padx=20, pady=5, sticky="w")

        self.chk_upper = ctk.CTkCheckBox(
            self.frame_entropy, 
            text="Misturar Maiúsculas e Minúsculas", 
            variable=self.var_upper
        )
        self.chk_upper.grid(row=2, column=0, padx=20, pady=5, sticky="w")

        self.chk_digits = ctk.CTkCheckBox(
            self.frame_entropy, 
            text="Incluir Números", 
            variable=self.var_digits
        )
        self.chk_digits.grid(row=3, column=0, padx=20, pady=5, sticky="w")

        self.chk_specials = ctk.CTkCheckBox(
            self.frame_entropy, 
            text="Incluir Caracteres Especiais (!@#$%^&*)", 
            variable=self.var_specials
        )
        self.chk_specials.grid(row=4, column=0, padx=20, pady=5, sticky="w")

        # Slider para controle de Comprimento
        self.lbl_length = ctk.CTkLabel(
            self.frame_entropy, 
            text="Comprimento: 16", 
            font=ctk.CTkFont(size=14)
        )
        self.lbl_length.grid(row=5, column=0, padx=20, pady=(20, 0), sticky="w")

        self.slider_length = ctk.CTkSlider(
            self.frame_entropy, 
            from_=8, 
            to=64, 
            number_of_steps=56, 
            command=self._update_length_label
        )
        self.slider_length.set(16)
        self.slider_length.grid(row=6, column=0, padx=20, pady=(5, 20), sticky="ew")

        # 3. Botões de Ação
        self.frame_actions = ctk.CTkFrame(self, fg_color="transparent")
        self.frame_actions.grid(row=2, column=0, padx=40, pady=10, sticky="ew")
        self.frame_actions.grid_columnconfigure((0, 1), weight=1)

        self.btn_nick = ctk.CTkButton(
            self.frame_actions, 
            text="Gerar Nickname", 
            fg_color="#4B0082", 
            hover_color="#3A006F",
            command=lambda: self.generate("Nickname")
        )
        self.btn_nick.grid(row=0, column=0, padx=(0, 10), pady=10, sticky="ew")

        self.btn_pass = ctk.CTkButton(
            self.frame_actions, 
            text="Gerar Senha Forte", 
            fg_color="#006400", 
            hover_color="#004D00",
            command=lambda: self.generate("Senha")
        )
        self.btn_pass.grid(row=0, column=1, padx=(10, 0), pady=10, sticky="ew")

        # 4. Result Dashboard
        self.frame_results = ctk.CTkFrame(self)
        self.frame_results.grid(row=3, column=0, padx=40, pady=10, sticky="ew")
        self.frame_results.grid_columnconfigure(0, weight=1)

        # Usando Entry para exibir a senha permitindo selecionar e ver
        self.entry_result = ctk.CTkEntry(
            self.frame_results, 
            font=ctk.CTkFont(size=18, family="Consolas"), 
            justify="center",
            state="readonly"
        )
        self.entry_result.grid(row=0, column=0, padx=(20, 10), pady=20, sticky="ew")

        self.btn_copy = ctk.CTkButton(
            self.frame_results, 
            text="Copiar", 
            width=80, 
            command=self._copy_to_clipboard
        )
        self.btn_copy.grid(row=0, column=1, padx=(0, 20), pady=20)

        # 5. Status de Log
        self.lbl_status = ctk.CTkLabel(
            self, 
            text="Status: Aguardando...", 
            text_color="gray", 
            font=ctk.CTkFont(size=12)
        )
        self.lbl_status.grid(row=4, column=0, padx=40, pady=(5, 20), sticky="w")

    def _update_length_label(self, value: float) -> None:
        """Callback acionado quando o Slider altera o comprimento."""
        self.lbl_length.configure(text=f"Comprimento: {int(value)}")

    def _copy_to_clipboard(self) -> None:
        """Copia o conteúdo final no widget gerado para o Clipboard."""
        content = self.entry_result.get()
        if content:
            self.clipboard_clear()
            self.clipboard_append(content)
            self._update_status("Copiado para a área de transferência!", "#00FF7F")

    def _update_status(self, msg: str, color_hex: str = "white") -> None:
        """Atualiza a label de Feedback/Status na UI."""
        self.lbl_status.configure(text=f"Status: {msg}", text_color=color_hex)

    def _build_charset(self) -> str:
        """
        Lógica dinâmica para obter o conjunto de caracteres autorizados
        dependendo exclusivamente das BooleanVar dos checkboxes.
        """
        charset = ""
        # Checkbox 1
        if self.var_lower.get():
            charset += string.ascii_lowercase
        # Checkbox 2
        if self.var_upper.get():
            charset += string.ascii_uppercase
        # Checkbox 3
        if self.var_digits.get():
            charset += string.digits
        # Checkbox 4 (Regra específica solicitando caracteres especiais)
        if self.var_specials.get():
            charset += string.punctuation
            
        return charset

    def generate(self, gen_type: str) -> None:
        """Gera um Nickname ou Senha Forte baseando-se no charset verificado."""
        charset = self._build_charset()
        
        # Validação de estado obrigatória
        if not charset:
            self._update_status("⚠️ ERRO: Selecione ao menos um critério nos parâmetros!", "#FF6347")
            return

        length = int(self.slider_length.get())
        
        try:
            if gen_type == "Senha":
                # Geração Criptograficamente Segura iterativa iterando iterável dinâmico
                result = "".join(secrets.choice(charset) for _ in range(length))
                
            elif gen_type == "Nickname":
                # Lógica adaptada com dicionário interno para nicknames semânticos e seguros
                word = secrets.choice(self.dict_words)
                
                # Adapta a caselidade da palavra ao charset permitido
                if self.var_lower.get() and not self.var_upper.get():
                    word = word.lower()
                elif self.var_upper.get() and not self.var_lower.get():
                    word = word.upper()
                elif not self.var_lower.get() and not self.var_upper.get():
                    # Se não selecionar letras, ignore as palavras do dicionario.
                    word = ""
                
                remaining_length = length - len(word)
                if remaining_length > 0:
                    extra_chars = "".join(secrets.choice(charset) for _ in range(remaining_length))
                    # Intercala uma palavra natural com símbolos/números no final
                    result = word + extra_chars
                elif remaining_length == 0:
                    if not word:
                         result = "".join(secrets.choice(charset) for _ in range(length))
                    else:
                         result = word
                else: 
                    # Se a palavra for maior que o comprimento selecionado, trunca a palavra
                    if word:
                        result = word[:length]
                    else:
                        result = "".join(secrets.choice(charset) for _ in range(length))
            else:
                return

            # Atualização da UI
            self.entry_result.configure(state="normal")
            self.entry_result.delete(0, tk.END)
            self.entry_result.insert(0, result)
            self.entry_result.configure(state="readonly")
            
            # Executa a auditoria local controlada
            self._log_audit(gen_type, length, result)
            self._update_status(f"Sucesso: {gen_type} gerado e validado de forma segura.", "#00FF7F")
            
        except Exception as e:
            self._update_status(f"Erro interno durante a geração: {str(e)}", "#FF4500")

    def _log_audit(self, gen_type: str, length: int, value: str) -> None:
        """
        Sistema de Logging seguro aplicando append rigoroso tratando eventuais exceções IO.
        Máscara exigida: [YYYY-MM-DD HH:MM:SS] - TIPO - COMPRIMENTO - VALOR GERADO
        """
        try:
            # Type hints e exceptions handling
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            log_line = f"[{timestamp}] - {gen_type.upper()} - {length} - {value}\n"
            
            # Utilizar modo 'a' com utf-8 para gravar sem comprometer passados (Append automático)
            with open("credential_audit.log", "a", encoding="utf-8") as f:
                f.write(log_line)
                
        except IOError as io_err:
            self._update_status(f"Erro de I/O em arquivo de log: {str(io_err)}", "#FF4500")
        except Exception as ex:
            self._update_status(f"Falha ao executar auditoria local: {str(ex)}", "#FF4500")


if __name__ == "__main__":
    app = SafeIdentityGeneratorApp()
    app.mainloop()
