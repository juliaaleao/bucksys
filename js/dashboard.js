// ============================================
// 💼 BUCKSYS - DASHBOARD PRINCIPAL
// ============================================

(function() {
    'use strict';

    // ═══════════════════════════════════════
    // DADOS
    // ═══════════════════════════════════════
    var transactions = [];

    function carregarDados() {
        try {
            var salvos = localStorage.getItem('bucksys_transactions');
            if (salvos) {
                transactions = JSON.parse(salvos);
                console.log('📦 Dados carregados do localStorage:', transactions.length, 'transações');
            } else {
                console.log('📦 Nenhum dado salvo. Criando dados de exemplo...');
                criarDadosExemplo();
            }
        } catch(e) {
            console.error('Erro ao carregar:', e);
            criarDadosExemplo();
        }
    }

    function criarDadosExemplo() {
        var hoje = new Date();
        var mes = hoje.getMonth();
        var ano = hoje.getFullYear();
        
        transactions = [
            { id: 1, descricao: 'Salário', valor: 5000, tipo: 'receita', categoria: 'Trabalho', data: new Date(ano, mes, 5).toISOString() },
            { id: 2, descricao: 'Aluguel', valor: 1500, tipo: 'despesa', categoria: 'Moradia', data: new Date(ano, mes, 10).toISOString() },
            { id: 3, descricao: 'Supermercado', valor: 850.50, tipo: 'despesa', categoria: 'Alimentação', data: new Date(ano, mes, 15).toISOString() },
            { id: 4, descricao: 'Freelance Design', valor: 2000, tipo: 'receita', categoria: 'Extra', data: new Date(ano, mes, 20).toISOString() },
            { id: 5, descricao: 'Internet', valor: 119.90, tipo: 'despesa', categoria: 'Contas', data: new Date(ano, mes, 8).toISOString() },
            { id: 6, descricao: 'Farmácia', valor: 89.90, tipo: 'despesa', categoria: 'Saúde', data: new Date(ano, mes, 14).toISOString() },
            { id: 7, descricao: 'Gasolina', valor: 250, tipo: 'despesa', categoria: 'Transporte', data: new Date(ano, mes, 18).toISOString() }
        ];
        
        salvarDados();
        console.log('📦 Dados de exemplo criados:', transactions.length, 'transações');
    }

    function salvarDados() {
        try {
            localStorage.setItem('bucksys_transactions', JSON.stringify(transactions));
        } catch(e) {
            console.error('Erro ao salvar:', e);
        }
    }

    // ═══════════════════════════════════════
    // EXPOR TRANSAÇÕES (IMPORTANTE!)
    // ═══════════════════════════════════════
    function getTransactions() {
        return transactions;
    }

    // ═══════════════════════════════════════
    // CÁLCULOS
    // ═══════════════════════════════════════
    function calcularTotais() {
        var receitas = 0;
        var despesas = 0;
        
        transactions.forEach(function(t) {
            if (t.tipo === 'receita') receitas += t.valor;
            if (t.tipo === 'despesa') despesas += t.valor;
        });
        
        return {
            receitas: receitas,
            despesas: despesas,
            saldo: receitas - despesas
        };
    }

    // ═══════════════════════════════════════
    // ATUALIZAR TELA
    // ═══════════════════════════════════════
    function atualizarCards() {
        var totais = calcularTotais();
        
        var elReceitas = document.getElementById('totalReceitas');
        var elDespesas = document.getElementById('totalDespesas');
        var elSaldo = document.getElementById('saldoTotal');
        
        if (elReceitas) {
            elReceitas.textContent = 'R$ ' + totais.receitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
        }
        if (elDespesas) {
            elDespesas.textContent = 'R$ ' + totais.despesas.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
        }
        if (elSaldo) {
            elSaldo.textContent = 'R$ ' + totais.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
        }
    }

    function atualizarTabela(dados) {
        var tbody = document.getElementById('transactionsBody');
        if (!tbody) return;
        
        var lista = dados || transactions;
        
        if (lista.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-5">Nenhuma transação encontrada</td></tr>';
            return;
        }
        
        tbody.innerHTML = lista.map(function(t) {
            var data = new Date(t.data);
            var dataStr = isNaN(data.getTime()) ? 'Data inválida' : data.toLocaleDateString('pt-BR');
            var valorStr = (t.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
            var sinal = t.tipo === 'receita' ? '+' : '-';
            var cor = t.tipo === 'receita' ? 'text-success' : 'text-danger';
            var badgeClass = t.tipo === 'receita' ? 'badge-receita' : 'badge-despesa';
            var tipoTexto = t.tipo === 'receita' ? 'Receita' : 'Despesa';
            
            return '<tr>' +
                '<td><div class="fw-semibold">' + escapeHtml(t.descricao) + '</div><small class="text-muted">' + escapeHtml(t.categoria) + '</small></td>' +
                '<td><span class="badge-transaction ' + badgeClass + '">' + tipoTexto + '</span></td>' +
                '<td>' + dataStr + '</td>' +
                '<td class="fw-semibold ' + cor + '">' + sinal + ' R$ ' + valorStr + '</td>' +
                '<td><button class="btn-action" onclick="window.buckSys.deletar(' + t.id + ')" title="Excluir" aria-label="Excluir ' + escapeHtml(t.descricao) + '"><i class="bi bi-trash"></i></button></td>' +
                '</tr>';
        }).join('');
    }

    function atualizarFiltroCategoria() {
        var select = document.getElementById('filterCategory');
        if (!select) return;
        
        var valorAtual = select.value;
        var categorias = [];
        
        transactions.forEach(function(t) {
            if (categorias.indexOf(t.categoria) === -1) {
                categorias.push(t.categoria);
            }
        });
        
        categorias.sort();
        
        var html = '<option value="">Todas categorias</option>';
        categorias.forEach(function(c) {
            html += '<option value="' + c + '">' + c + '</option>';
        });
        
        select.innerHTML = html;
        
        if (valorAtual && categorias.indexOf(valorAtual) !== -1) {
            select.value = valorAtual;
        }
    }

    function atualizarTudo() {
        console.log('🔄 Atualizando dashboard...');
        atualizarCards();
        atualizarTabela();
        atualizarFiltroCategoria();
        
        // Agora os dados JÁ estão carregados, então os gráficos vão funcionar
        if (window.BuckSysCharts && window.BuckSysCharts.atualizar) {
            console.log('📊 Chamando atualização dos gráficos...');
            window.BuckSysCharts.atualizar();
        }
    }

    // ═══════════════════════════════════════
    // AÇÕES
    // ═══════════════════════════════════════
    function adicionarTransacao() {
        var descricao = document.getElementById('txDescricao');
        var valor = document.getElementById('txValor');
        var tipo = document.getElementById('txTipo');
        var categoria = document.getElementById('txCategoria');
        var data = document.getElementById('txData');
        
        if (!descricao || !valor || !tipo || !categoria) return;
        
        var desc = descricao.value.trim();
        var val = parseFloat(valor.value);
        var tip = tipo.value;
        var cat = categoria.value;
        var dat = data.value || new Date().toISOString();
        
        if (!desc || isNaN(val) || !tip || !cat) {
            alert('Preencha todos os campos!');
            return;
        }
        
        transactions.unshift({
            id: Date.now(),
            descricao: desc,
            valor: val,
            tipo: tip,
            categoria: cat,
            data: dat
        });
        
        salvarDados();
        atualizarTudo();
        
        // Fecha modal
        var modalEl = document.getElementById('modalTransacao');
        if (modalEl) {
            try {
                var modal = bootstrap.Modal.getInstance(modalEl);
                if (modal) modal.hide();
            } catch(e) {}
        }
        
        // Limpa form
        var form = document.getElementById('formTransacao');
        if (form) form.reset();
    }

    function deletarTransacao(id) {
        if (!confirm('Excluir esta transação?')) return;
        
        transactions = transactions.filter(function(t) {
            return t.id !== id;
        });
        
        salvarDados();
        atualizarTudo();
    }

    function filtrarTabela() {
        var busca = document.getElementById('searchTransaction');
        var categoria = document.getElementById('filterCategory');
        
        if (!busca && !categoria) return;
        
        var termo = busca ? busca.value.toLowerCase() : '';
        var cat = categoria ? categoria.value : '';
        
        var filtrados = transactions.filter(function(t) {
            var matchBusca = true;
            var matchCat = true;
            
            if (termo) {
                matchBusca = t.descricao.toLowerCase().indexOf(termo) !== -1 ||
                             t.categoria.toLowerCase().indexOf(termo) !== -1;
            }
            
            if (cat) {
                matchCat = t.categoria === cat;
            }
            
            return matchBusca && matchCat;
        });
        
        atualizarTabela(filtrados);
    }

    // ═══════════════════════════════════════
    // DATA ATUAL
    // ═══════════════════════════════════════
    function mostrarData() {
        var el = document.getElementById('currentDate');
        if (!el) return;
        
        var hoje = new Date();
        el.textContent = hoje.toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    // ═══════════════════════════════════════
    // COOKIES
    // ═══════════════════════════════════════
    function setupCookies() {
        var banner = document.getElementById('cookieBanner');
        var btn = document.getElementById('acceptCookies');
        
        if (!banner || !btn) return;
        
        if (localStorage.getItem('bucksys_cookies') === 'accepted') {
            banner.style.display = 'none';
        }
        
        btn.addEventListener('click', function() {
            localStorage.setItem('bucksys_cookies', 'accepted');
            banner.style.display = 'none';
        });
    }

    // ═══════════════════════════════════════
    // SEGURANÇA
    // ═══════════════════════════════════════
    function escapeHtml(text) {
        if (!text) return '';
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    // ═══════════════════════════════════════
    // EVENTOS
    // ═══════════════════════════════════════
    function setupEventos() {
        var form = document.getElementById('formTransacao');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                adicionarTransacao();
            });
        }
        
        var busca = document.getElementById('searchTransaction');
        if (busca) {
            busca.addEventListener('input', filtrarTabela);
        }
        
        var filtro = document.getElementById('filterCategory');
        if (filtro) {
            filtro.addEventListener('change', filtrarTabela);
        }
        
        var menuToggle = document.getElementById('menuToggle');
        var sidebar = document.getElementById('sidebar');
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', function() {
                sidebar.classList.toggle('show');
            });
        }
        
        setupCookies();
    }

    // ═══════════════════════════════════════
    // INICIALIZAÇÃO (ORDEM CORRETA!)
    // ═══════════════════════════════════════
    function init() {
        console.log('🚀 Iniciando BuckSys Dashboard...');
        
        // 1️⃣ PRIMEIRO: carregar dados
        carregarDados();
        
        // 2️⃣ SEGUNDO: configurar eventos
        setupEventos();
        
        // 3️⃣ TERCEIRO: mostrar data
        mostrarData();
        
        // 4️⃣ QUARTO: atualizar toda a interface
        atualizarTudo();
        
        console.log('✅ Dashboard pronto!');
        console.log('   Transações carregadas:', transactions.length);
        console.log('   Dados:', transactions);
    }

    // ═══════════════════════════════════════
    // API PÚBLICA (COM GETTER!)
    // ═══════════════════════════════════════
    window.buckSys = {
        get transactions() {
            return transactions;
        },
        deletar: deletarTransacao,
        atualizar: atualizarTudo,
        adicionar: adicionarTransacao
    };

    // Inicia quando DOM estiver pronto
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();