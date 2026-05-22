// ============================================
// 📊 BUCKSYS - GRÁFICOS (Versão Robusta)
// ============================================

(function() {
    'use strict';

    console.log('📊 Charts.js - Carregando...');

    // ═══════════════════════════════════════
    // VERIFICAÇÕES INICIAIS
    // ═══════════════════════════════════════
    
    // Verifica se Chart.js existe
    if (typeof Chart === 'undefined') {
        console.warn('⚠️ Chart.js não está disponível. Gráficos desabilitados.');
        console.warn('   Verifique se o script do Chart.js foi carregado antes deste arquivo.');
        return; // Para tudo aqui, não quebra o dashboard
    }

    console.log('✅ Chart.js detectado:', Chart.version);

    // ═══════════════════════════════════════
    // CONFIGURAÇÃO GLOBAL DO CHART.JS
    // ═══════════════════════════════════════
    
    // Configura fonte padrão
    if (Chart.defaults) {
        Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
        Chart.defaults.font.size = 12;
        Chart.defaults.plugins.tooltip.enabled = true;
    }

    // ═══════════════════════════════════════
    // ARMAZENA INSTÂNCIAS DOS GRÁFICOS
    // ═══════════════════════════════════════
    var instancias = {};

    // ═══════════════════════════════════════
    // FUNÇÃO: Destruir gráfico existente
    // ═══════════════════════════════════════
    function destruirGrafico(id) {
        try {
            if (instancias[id]) {
                instancias[id].destroy();
                instancias[id] = null;
            }
        } catch(e) {
            console.warn('Aviso ao destruir gráfico:', e.message);
        }
    }

    // ═══════════════════════════════════════
    // GRÁFICO 1: Gastos por Categoria (Donut)
    // ═══════════════════════════════════════
    function criarGraficoCategorias() {
        console.log('📊 Tentando criar gráfico de categorias...');
        
        try {
            // Passo 1: Encontrar canvas
            var canvas = document.getElementById('graficoCategorias');
            if (!canvas) {
                console.warn('⚠️ Canvas #graficoCategorias não encontrado no HTML');
                return false;
            }
            console.log('  ✅ Canvas encontrado');

            // Passo 2: Pegar contexto 2D
            var ctx = canvas.getContext('2d');
            if (!ctx) {
                console.warn('⚠️ Não foi possível obter contexto 2D');
                return false;
            }
            console.log('  ✅ Contexto 2D obtido');

            // Passo 3: Pegar dados do dashboard
            if (!window.buckSys || !window.buckSys.transactions) {
                console.warn('⚠️ Dados do dashboard não disponíveis');
                return false;
            }
            
            var transactions = window.buckSys.transactions;
            console.log('  ✅ ' + transactions.length + ' transações disponíveis');

            // Passo 4: Filtrar apenas despesas e agrupar por categoria
            var gastosPorCategoria = {};
            
            transactions.forEach(function(t) {
                if (t.tipo === 'despesa' && t.valor > 0) {
                    if (!gastosPorCategoria[t.categoria]) {
                        gastosPorCategoria[t.categoria] = 0;
                    }
                    gastosPorCategoria[t.categoria] += t.valor;
                }
            });

            var categorias = Object.keys(gastosPorCategoria);
            var valores = Object.values(gastosPorCategoria);

            console.log('  ✅ ' + categorias.length + ' categorias encontradas:', categorias);

            if (categorias.length === 0) {
                console.log('  ℹ️ Nenhuma despesa para exibir no gráfico');
                mostrarMensagemVazia(canvas, 'Cadastre despesas para ver o gráfico');
                return false;
            }

            // Passo 5: Destruir gráfico anterior
            destruirGrafico('categorias');

            // Passo 6: Cores
            var cores = [
                '#C62828', // Vermelho
                '#3D9B76', // Verde
                '#D4A055', // Caramelo
                '#1565C0', // Azul
                '#E57373', // Vermelho claro
                '#81C784', // Verde claro
                '#FFB74D', // Laranja
                '#64B5F6', // Azul claro
                '#FF8A65', // Laranja escuro
                '#4DB6AC', // Verde água
            ];

            // Passo 7: Criar o gráfico
            instancias['categorias'] = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: categorias,
                    datasets: [{
                        data: valores,
                        backgroundColor: cores.slice(0, categorias.length),
                        borderWidth: 2,
                        borderColor: '#FFFFFF',
                        hoverBorderWidth: 3,
                        hoverBorderColor: '#FFFFFF',
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 16,
                                usePointStyle: true,
                                pointStyleWidth: 8,
                                font: {
                                    size: 12
                                },
                                color: '#616161',
                                generateLabels: function(chart) {
                                    var data = chart.data;
                                    return data.labels.map(function(label, i) {
                                        var valor = data.datasets[0].data[i];
                                        var valorFormatado = valor.toLocaleString('pt-BR', {
                                            minimumFractionDigits: 2
                                        });
                                        return {
                                            text: label + ' (R$ ' + valorFormatado + ')',
                                            fillStyle: data.datasets[0].backgroundColor[i],
                                            strokeStyle: data.datasets[0].backgroundColor[i],
                                            lineWidth: 0,
                                            hidden: false,
                                            index: i
                                        };
                                    });
                                }
                            }
                        },
                        tooltip: {
                            backgroundColor: '#FFFFFF',
                            titleColor: '#212121',
                            bodyColor: '#424242',
                            borderColor: '#E0E0E0',
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 8,
                            displayColors: true,
                            callbacks: {
                                label: function(context) {
                                    var total = context.dataset.data.reduce(function(a, b) {
                                        return a + b;
                                    }, 0);
                                    var valor = context.parsed;
                                    var percentual = total > 0 ? ((valor / total) * 100).toFixed(1) : 0;
                                    var valorStr = valor.toLocaleString('pt-BR', {
                                        minimumFractionDigits: 2
                                    });
                                    return ' R$ ' + valorStr + ' (' + percentual + '%)';
                                }
                            }
                        }
                    }
                }
            });

            // Remove mensagem vazia se existir
            removerMensagemVazia(canvas);

            console.log('  ✅ Gráfico de categorias CRIADO COM SUCESSO! 🎉');
            return true;

        } catch(erro) {
            console.error('  ❌ ERRO ao criar gráfico de categorias:', erro.message);
            console.error('  Stack:', erro.stack);
            return false;
        }
    }

    // ═══════════════════════════════════════
    // GRÁFICO 2: Fluxo Mensal (Barras)
    // ═══════════════════════════════════════
    function criarGraficoFluxo() {
        console.log('📊 Tentando criar gráfico de fluxo...');
        
        try {
            // Passo 1: Encontrar canvas
            var canvas = document.getElementById('graficoFluxo');
            if (!canvas) {
                console.warn('⚠️ Canvas #graficoFluxo não encontrado no HTML');
                return false;
            }
            console.log('  ✅ Canvas encontrado');

            // Passo 2: Pegar contexto 2D
            var ctx = canvas.getContext('2d');
            if (!ctx) {
                console.warn('⚠️ Não foi possível obter contexto 2D');
                return false;
            }
            console.log('  ✅ Contexto 2D obtido');

            // Passo 3: Pegar dados
            if (!window.buckSys || !window.buckSys.transactions) {
                console.warn('⚠️ Dados do dashboard não disponíveis');
                return false;
            }

            // Passo 4: Calcular últimos 6 meses
            var nomesMeses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
                              'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
            var hoje = new Date();
            var labels = [];
            var receitas = [];
            var despesas = [];

            for (var i = 5; i >= 0; i--) {
                var dataRef = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
                var mes = dataRef.getMonth();
                var ano = dataRef.getFullYear();

                labels.push(nomesMeses[mes]);

                // Filtra transações deste mês
                var transMes = window.buckSys.transactions.filter(function(t) {
                    var d = new Date(t.data);
                    return d.getFullYear() === ano && d.getMonth() === mes;
                });

                // Soma receitas
                var totalReceitas = 0;
                transMes.forEach(function(t) {
                    if (t.tipo === 'receita') {
                        totalReceitas += t.valor;
                    }
                });
                receitas.push(totalReceitas);

                // Soma despesas
                var totalDespesas = 0;
                transMes.forEach(function(t) {
                    if (t.tipo === 'despesa') {
                        totalDespesas += t.valor;
                    }
                });
                despesas.push(totalDespesas);
            }

            console.log('  ✅ Dados processados:', {
                meses: labels,
                receitas: receitas,
                despesas: despesas
            });

            // Passo 5: Destruir gráfico anterior
            destruirGrafico('fluxo');

            // Passo 6: Criar gráfico
            instancias['fluxo'] = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Receitas',
                            data: receitas,
                            backgroundColor: '#2E7D32',
                            borderRadius: 6,
                            borderSkipped: false,
                            barPercentage: 0.6,
                            categoryPercentage: 0.8,
                        },
                        {
                            label: 'Despesas',
                            data: despesas,
                            backgroundColor: '#C62828',
                            borderRadius: 6,
                            borderSkipped: false,
                            barPercentage: 0.6,
                            categoryPercentage: 0.8,
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 16,
                                usePointStyle: true,
                                pointStyleWidth: 8,
                                font: { size: 12 },
                                color: '#616161',
                            }
                        },
                        tooltip: {
                            backgroundColor: '#FFFFFF',
                            titleColor: '#212121',
                            bodyColor: '#424242',
                            borderColor: '#E0E0E0',
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 8,
                            displayColors: true,
                            callbacks: {
                                label: function(context) {
                                    var valor = context.parsed.y.toLocaleString('pt-BR', {
                                        minimumFractionDigits: 2
                                    });
                                    return ' ' + context.dataset.label + ': R$ ' + valor;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: '#F5F5F5',
                                drawBorder: false,
                            },
                            ticks: {
                                color: '#9E9E9E',
                                font: { size: 11 },
                                callback: function(value) {
                                    if (value >= 1000) {
                                        return 'R$ ' + (value / 1000).toFixed(1) + 'k';
                                    }
                                    return 'R$ ' + value;
                                }
                            }
                        },
                        x: {
                            grid: {
                                display: false,
                            },
                            ticks: {
                                color: '#9E9E9E',
                                font: { size: 11 },
                            }
                        }
                    }
                }
            });

            // Remove mensagem vazia
            removerMensagemVazia(canvas);

            console.log('  ✅ Gráfico de fluxo CRIADO COM SUCESSO! 🎉');
            return true;

        } catch(erro) {
            console.error('  ❌ ERRO ao criar gráfico de fluxo:', erro.message);
            console.error('  Stack:', erro.stack);
            return false;
        }
    }

    // ═══════════════════════════════════════
    // MENSAGEM QUANDO NÃO HÁ DADOS
    // ═══════════════════════════════════════
    function mostrarMensagemVazia(canvas, mensagem) {
        try {
            // Esconde o canvas
            canvas.style.display = 'none';

            // Verifica se já existe mensagem
            var container = canvas.parentElement;
            var msgExistente = container.querySelector('.chart-empty-message');
            if (msgExistente) {
                msgExistente.querySelector('span').textContent = mensagem;
                return;
            }

            // Cria elemento de mensagem
            var div = document.createElement('div');
            div.className = 'chart-empty-message';
            div.innerHTML = '<span>' + mensagem + '</span>';
            div.style.cssText = [
                'display: flex;',
                'align-items: center;',
                'justify-content: center;',
                'height: 100%;',
                'min-height: 250px;',
                'color: #9E9E9E;',
                'font-size: 0.9rem;',
                'text-align: center;',
                'position: absolute;',
                'top: 0;',
                'left: 0;',
                'right: 0;',
                'bottom: 0;',
            ].join('');

            // Garante que o container tem position relative
            if (getComputedStyle(container).position === 'static') {
                container.style.position = 'relative';
            }

            container.appendChild(div);
        } catch(e) {
            console.warn('Erro ao mostrar mensagem vazia:', e.message);
        }
    }

    function removerMensagemVazia(canvas) {
        try {
            canvas.style.display = '';
            var container = canvas.parentElement;
            var msg = container.querySelector('.chart-empty-message');
            if (msg) {
                msg.remove();
            }
        } catch(e) {
            // Silencioso
        }
    }

    // ═══════════════════════════════════════
    // REDIMENSIONAMENTO
    // ═══════════════════════════════════════
    var resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            Object.keys(instancias).forEach(function(key) {
                try {
                    if (instancias[key] && instancias[key].resize) {
                        instancias[key].resize();
                    }
                } catch(e) {}
            });
        }, 250);
    });

    // ═══════════════════════════════════════
    // API PÚBLICA
    // ═══════════════════════════════════════
    window.BuckSysCharts = {
        init: function() {
            console.log('📊 Inicializando gráficos...');
            console.log('──────────────────────────────');
            criarGraficoCategorias();
            criarGraficoFluxo();
            console.log('──────────────────────────────');
        },
        
        atualizar: function() {
            console.log('📊 Atualizando gráficos...');
            criarGraficoCategorias();
            criarGraficoFluxo();
        },
        
        destruirTodos: function() {
            Object.keys(instancias).forEach(function(key) {
                destruirGrafico(key);
            });
        },

        // Para debug
        getInstancias: function() {
            return instancias;
        }
    };

    console.log('✅ Charts.js carregado e pronto!');
    console.log('   Comandos disponíveis no console:');
    console.log('   - BuckSysCharts.init()     → Criar gráficos');
    console.log('   - BuckSysCharts.atualizar() → Atualizar gráficos');
    console.log('   - BuckSysCharts.destruirTodos() → Remover gráficos');

})();