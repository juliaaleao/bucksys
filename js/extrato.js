// ============================================
// 📄 BUCKSYS - EXTRATO CONTROLLER
// ============================================

(function() {
    'use strict';

    // ═══════════════════════════════════════
    // ESTADO
    // ═══════════════════════════════════════
    var transacoes = [];
    var transacoesFiltradas = [];
    var filtros = {
        dataInicio: null,
        dataFim: null,
        tipo: '',
        categoria: ''
    };

    // ═══════════════════════════════════════
    // INICIALIZAÇÃO
    // ═══════════════════════════════════════
    function init() {
        console.log('📄 Inicializando Extrato...');
        
        carregarDados();
        configurarFiltros();
        aplicarFiltros();
        preencherCategorias();
        mostrarPeriodoAtual();
        
        console.log('✅ Extrato pronto!');
    }

    function carregarDados() {
        try {
            var salvos = localStorage.getItem('bucksys_transactions');
            if (salvos) {
                transacoes = JSON.parse(salvos);
            } else {
                // Dados de exemplo se não houver nada
                transacoes = gerarDadosExemplo();
                localStorage.setItem('bucksys_transactions', JSON.stringify(transacoes));
            }
            
            // Ordena por data (mais recente primeiro)
            transacoes.sort(function(a, b) {
                return new Date(b.data) - new Date(a.data);
            });
            
            console.log('📦 ' + transacoes.length + ' transações carregadas.');
        } catch(e) {
            console.error('Erro ao carregar dados:', e);
            transacoes = [];
        }
    }

    function gerarDadosExemplo() {
        var hoje = new Date();
        var trans = [];
        
        // Gera 3 meses de dados de exemplo
        for (var m = 2; m >= 0; m--) {
            var mes = hoje.getMonth() - m;
            var ano = hoje.getFullYear();
            
            if (mes < 0) {
                mes += 12;
                ano--;
            }
            
            trans.push(
                { id: Date.now() + Math.random(), descricao: 'Salário', valor: 5000, tipo: 'receita', categoria: 'Trabalho', data: new Date(ano, mes, 5).toISOString() },
                { id: Date.now() + Math.random(), descricao: 'Aluguel', valor: 1500, tipo: 'despesa', categoria: 'Moradia', data: new Date(ano, mes, 10).toISOString() },
                { id: Date.now() + Math.random(), descricao: 'Supermercado', valor: 850.50, tipo: 'despesa', categoria: 'Alimentação', data: new Date(ano, mes, 15).toISOString() },
                { id: Date.now() + Math.random(), descricao: 'Freelance', valor: 2000, tipo: 'receita', categoria: 'Extra', data: new Date(ano, mes, 20).toISOString() },
                { id: Date.now() + Math.random(), descricao: 'Internet', valor: 119.90, tipo: 'despesa', categoria: 'Contas', data: new Date(ano, mes, 8).toISOString() },
                { id: Date.now() + Math.random(), descricao: 'Farmácia', valor: 89.90, tipo: 'despesa', categoria: 'Saúde', data: new Date(ano, mes, 14).toISOString() }
            );
        }
        
        return trans;
    }

    // ═══════════════════════════════════════
    // FILTROS
    // ═══════════════════════════════════════
    function configurarFiltros() {
        // Define datas padrão (último mês)
        var hoje = new Date();
        var inicioMes = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
        var fimMes = hoje;
        
        document.getElementById('filterDataInicio').value = formatarDataInput(inicioMes);
        document.getElementById('filterDataFim').value = formatarDataInput(fimMes);
    }

    function aplicarFiltros() {
        // Lê valores dos inputs
        filtros.dataInicio = document.getElementById('filterDataInicio').value || null;
        filtros.dataFim = document.getElementById('filterDataFim').value || null;
        filtros.tipo = document.getElementById('filterTipo').value;
        filtros.categoria = document.getElementById('filterCategoria').value;
        
        // Filtra
        transacoesFiltradas = transacoes.filter(function(t) {
            var dataTransacao = new Date(t.data);
            
            // Filtro data início
            if (filtros.dataInicio) {
                var dataInicio = new Date(filtros.dataInicio + 'T00:00:00');
                if (dataTransacao < dataInicio) return false;
            }
            
            // Filtro data fim
            if (filtros.dataFim) {
                var dataFim = new Date(filtros.dataFim + 'T23:59:59');
                if (dataTransacao > dataFim) return false;
            }
            
            // Filtro tipo
            if (filtros.tipo && t.tipo !== filtros.tipo) return false;
            
            // Filtro categoria
            if (filtros.categoria && t.categoria !== filtros.categoria) return false;
            
            return true;
        });
        
        console.log('🔍 ' + transacoesFiltradas.length + ' transações após filtros.');
        
        renderizarTabela();
        renderizarResumo();
        mostrarPeriodoAtual();
    }

    function limparFiltros() {
        document.getElementById('filterDataInicio').value = '';
        document.getElementById('filterDataFim').value = '';
        document.getElementById('filterTipo').value = '';
        document.getElementById('filterCategoria').value = '';
        aplicarFiltros();
    }

    function preencherCategorias() {
        var select = document.getElementById('filterCategoria');
        var categorias = [];
        
        transacoes.forEach(function(t) {
            if (categorias.indexOf(t.categoria) === -1) {
                categorias.push(t.categoria);
            }
        });
        
        categorias.sort();
        
        categorias.forEach(function(c) {
            var option = document.createElement('option');
            option.value = c;
            option.textContent = c;
            select.appendChild(option);
        });
    }

    // ═══════════════════════════════════════
    // RENDERIZAÇÃO
    // ═══════════════════════════════════════
    function renderizarResumo() {
        var receitas = 0;
        var despesas = 0;
        
        transacoesFiltradas.forEach(function(t) {
            if (t.tipo === 'receita') receitas += t.valor;
            if (t.tipo === 'despesa') despesas += t.valor;
        });
        
        var saldo = receitas - despesas;
        
        var html = 
            '<div class="resumo-card">' +
                '<div class="label">Receitas</div>' +
                '<div class="valor receita">' + formatarMoeda(receitas) + '</div>' +
            '</div>' +
            '<div class="resumo-card">' +
                '<div class="label">Despesas</div>' +
                '<div class="valor despesa">' + formatarMoeda(despesas) + '</div>' +
            '</div>' +
            '<div class="resumo-card">' +
                '<div class="label">Saldo</div>' +
                '<div class="valor saldo">' + formatarMoeda(saldo) + '</div>' +
            '</div>' +
            '<div class="resumo-card">' +
                '<div class="label">Transações</div>' +
                '<div class="valor" style="color: #424242;">' + transacoesFiltradas.length + '</div>' +
            '</div>';
        
        document.getElementById('resumoExtrato').innerHTML = html;
    }

    function renderizarTabela() {
        var tbody = document.getElementById('extratoBody');
        var tfoot = document.getElementById('extratoFooter');
        
        if (transacoesFiltradas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-5">' +
                '<i class="bi bi-inbox d-block mb-2" style="font-size: 2rem; opacity: 0.3;"></i>' +
                'Nenhuma transação encontrada no período</td></tr>';
            tfoot.innerHTML = '';
            return;
        }
        
        // Agrupa por mês
        var html = '';
        var mesAtual = '';
        var totalReceitas = 0;
        var totalDespesas = 0;
        
        transacoesFiltradas.forEach(function(t) {
            var data = new Date(t.data);
            var mesAno = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
            
            // Divisor de mês
            if (mesAno !== mesAtual) {
                mesAtual = mesAno;
                html += '<tr class="mes-divider"><td colspan="5">' + 
                        mesAno.charAt(0).toUpperCase() + mesAno.slice(1) + '</td></tr>';
            }
            
            var dataStr = data.toLocaleDateString('pt-BR');
            var valorStr = formatarMoeda(t.valor);
            var sinal = t.tipo === 'receita' ? '+' : '-';
            var corValor = t.tipo === 'receita' ? 'text-success' : 'text-danger';
            var badgeClass = t.tipo === 'receita' ? 'badge-receita' : 'badge-despesa';
            var tipoTexto = t.tipo === 'receita' ? 'Receita' : 'Despesa';
            
            if (t.tipo === 'receita') totalReceitas += t.valor;
            if (t.tipo === 'despesa') totalDespesas += t.valor;
            
            html += '<tr>' +
                '<td>' + dataStr + '</td>' +
                '<td class="fw-semibold">' + escapeHtml(t.descricao) + '</td>' +
                '<td>' + escapeHtml(t.categoria) + '</td>' +
                '<td><span class="badge-transaction ' + badgeClass + '">' + tipoTexto + '</span></td>' +
                '<td class="text-end fw-semibold ' + corValor + '">' + sinal + ' R$ ' + valorStr + '</td>' +
                '</tr>';
        });
        
        tbody.innerHTML = html;
        
        // Rodapé com totais
        tfoot.innerHTML = '<tr class="tabela-total">' +
            '<td colspan="3">Total do Período</td>' +
            '<td><strong>' + transacoesFiltradas.length + ' transações</strong></td>' +
            '<td class="text-end">' +
                '<span class="text-success fw-bold">+ ' + formatarMoeda(totalReceitas) + '</span> ' +
                '<span class="text-danger fw-bold">- ' + formatarMoeda(totalDespesas) + '</span> ' +
                '<br><small class="text-muted">Saldo: ' + formatarMoeda(totalReceitas - totalDespesas) + '</small>' +
            '</td>' +
            '</tr>';
    }

    function mostrarPeriodoAtual() {
        var el = document.getElementById('periodoAtual');
        if (!el) return;
        
        if (filtros.dataInicio && filtros.dataFim) {
            var inicio = new Date(filtros.dataInicio + 'T00:00:00');
            var fim = new Date(filtros.dataFim + 'T23:59:59');
            
            el.textContent = inicio.toLocaleDateString('pt-BR') + ' até ' + 
                            fim.toLocaleDateString('pt-BR') + ' • ' + 
                            transacoesFiltradas.length + ' transações';
        } else {
            el.textContent = 'Todas as transações • ' + transacoesFiltradas.length + ' registros';
        }
    }

    // ═══════════════════════════════════════
    // EXPORTAÇÃO CSV
    // ═══════════════════════════════════════
    function exportarCSV() {
        if (transacoesFiltradas.length === 0) {
            alert('Não há transações para exportar no período selecionado.');
            return;
        }
        
        // Cabeçalho
        var csv = 'Data,Descrição,Categoria,Tipo,Valor\n';
        
        // Linhas
        transacoesFiltradas.forEach(function(t) {
            var data = new Date(t.data).toLocaleDateString('pt-BR');
            var valor = t.valor.toString().replace('.', ',');
            
            csv += '"' + data + '",';
            csv += '"' + t.descricao + '",';
            csv += '"' + t.categoria + '",';
            csv += '"' + (t.tipo === 'receita' ? 'Receita' : 'Despesa') + '",';
            csv += '"' + (t.tipo === 'receita' ? '' : '-') + 'R$ ' + valor + '"\n';
        });
        
        // Adiciona BOM para acentos funcionarem no Excel
        var BOM = '\uFEFF';
        var blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
        
        // Download
        var link = document.createElement('a');
        var url = URL.createObjectURL(blob);
        link.href = url;
        link.download = 'bucksys_extrato_' + new Date().toISOString().slice(0, 10) + '.csv';
        link.click();
        URL.revokeObjectURL(url);
        
        console.log('📥 CSV exportado com ' + transacoesFiltradas.length + ' transações.');
    }

    // ═══════════════════════════════════════
    // EXPORTAÇÃO PDF (via Janela de Impressão)
    // ═══════════════════════════════════════
    function exportarPDF() {
        if (transacoesFiltradas.length === 0) {
            alert('Não há transações para exportar no período selecionado.');
            return;
        }
        
        // Cria uma janela temporária com conteúdo formatado para PDF
        var janela = window.open('', '_blank', 'width=800,height=600');
        
        var html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">' +
            '<title>BuckSys - Extrato</title>' +
            '<style>' +
                'body { font-family: Arial, sans-serif; padding: 40px; color: #333; }' +
                'h1 { color: #2E7D5F; font-size: 24px; margin-bottom: 5px; }' +
                'h2 { color: #757575; font-size: 14px; font-weight: normal; margin-bottom: 30px; }' +
                'table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }' +
                'th { background: #2E7D5F; color: white; padding: 12px 10px; text-align: left; font-size: 12px; text-transform: uppercase; }' +
                'td { padding: 10px; border-bottom: 1px solid #E0E0E0; font-size: 13px; }' +
                '.receita { color: #2E7D32; font-weight: bold; }' +
                '.despesa { color: #C62828; font-weight: bold; }' +
                '.total { font-weight: bold; background: #F5F5F5; }' +
                '.resumo { display: flex; gap: 30px; margin-bottom: 30px; }' +
                '.resumo div { flex: 1; text-align: center; padding: 15px; border: 1px solid #E0E0E0; border-radius: 8px; }' +
                '@media print { body { padding: 0; } }' +
            '</style></head><body>';
        
        // Cabeçalho
        html += '<h1>BuckSys - Extrato Financeiro</h1>';
        html += '<h2>Período: ' + document.getElementById('periodoAtual').textContent + '</h2>';
        
        // Resumo
        var receitas = 0, despesas = 0;
        transacoesFiltradas.forEach(function(t) {
            if (t.tipo === 'receita') receitas += t.valor;
            else despesas += t.valor;
        });
        
        html += '<div class="resumo">' +
            '<div><strong>Receitas</strong><br><span class="receita">+ ' + formatarMoeda(receitas) + '</span></div>' +
            '<div><strong>Despesas</strong><br><span class="despesa">- ' + formatarMoeda(despesas) + '</span></div>' +
            '<div><strong>Saldo</strong><br>' + formatarMoeda(receitas - despesas) + '</div>' +
            '</div>';
        
        // Tabela
        html += '<table><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Tipo</th><th style="text-align:right;">Valor</th></tr></thead><tbody>';
        
        transacoesFiltradas.forEach(function(t) {
            var data = new Date(t.data).toLocaleDateString('pt-BR');
            var valor = formatarMoeda(t.valor);
            var cor = t.tipo === 'receita' ? 'receita' : 'despesa';
            var sinal = t.tipo === 'receita' ? '+ ' : '- ';
            
            html += '<tr>' +
                '<td>' + data + '</td>' +
                '<td>' + t.descricao + '</td>' +
                '<td>' + t.categoria + '</td>' +
                '<td>' + (t.tipo === 'receita' ? 'Receita' : 'Despesa') + '</td>' +
                '<td style="text-align:right;" class="' + cor + '">' + sinal + 'R$ ' + valor + '</td>' +
                '</tr>';
        });
        
        html += '</tbody></table>';
        html += '<p style="text-align:center;color:#999;font-size:11px;">Gerado em ' + new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR') + '</p>';
        html += '</body></html>';
        
        janela.document.write(html);
        janela.document.close();
        
        // Aguarda carregar e imprime
        setTimeout(function() {
            janela.print();
        }, 500);
        
        console.log('📥 PDF enviado para impressão com ' + transacoesFiltradas.length + ' transações.');
    }

    // ═══════════════════════════════════════
    // UTILITÁRIOS
    // ═══════════════════════════════════════
    function formatarMoeda(valor) {
        return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function formatarDataInput(data) {
        var ano = data.getFullYear();
        var mes = String(data.getMonth() + 1).padStart(2, '0');
        var dia = String(data.getDate()).padStart(2, '0');
        return ano + '-' + mes + '-' + dia;
    }

    function escapeHtml(texto) {
        if (!texto) return '';
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(texto));
        return div.innerHTML;
    }

    // ═══════════════════════════════════════
    // API PÚBLICA
    // ═══════════════════════════════════════
    window.extratoController = {
    aplicarFiltros: aplicarFiltros,
    limparFiltros: limparFiltros,
    exportarCSV: exportarCSV,
    exportarPDF: exportarPDF,
    getTransacoes: function() { return transacoesFiltradas; },
    
    // 🆕 Adicionar transação pelo modal
    adicionarTransacao: function() {
        var descricao = document.getElementById('txDescricao')?.value?.trim();
        var valor = parseFloat(document.getElementById('txValor')?.value);
        var tipo = document.getElementById('txTipo')?.value;
        var categoria = document.getElementById('txCategoria')?.value;
        var data = document.getElementById('txData')?.value;
        
        if (!descricao || isNaN(valor) || !tipo || !categoria) {
            alert('Preencha todos os campos obrigatórios!');
            return;
        }
        
        transacoes.unshift({
            id: Date.now(),
            descricao: descricao,
            valor: valor,
            tipo: tipo,
            categoria: categoria,
            data: data || new Date().toISOString()
        });
        
        // Salva no localStorage
        localStorage.setItem('bucksys_transactions', JSON.stringify(transacoes));
        
        // Atualiza a página
        aplicarFiltros();
        
        // Fecha o modal
        var modalEl = document.getElementById('modalTransacao');
        if (modalEl) {
            try {
                var modal = bootstrap.Modal.getInstance(modalEl);
                if (modal) modal.hide();
            } catch(e) {}
        }
        
        // Limpa o formulário
        document.getElementById('formTransacao')?.reset();
        
        alert('Transação adicionada com sucesso!');
    }
};

    // Inicia quando DOM pronto
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();