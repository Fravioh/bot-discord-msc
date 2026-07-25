const { Client, GatewayIntentBits } = require('discord.js');
const { Player, QueryType } = require('discord-player');
const { DefaultExtractors } = require('@discord-player/extractor');

// Configuração do Cliente com a permissão MessageContent (obrigatória para usar !)
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent 
    ]
});

const player = new Player(client);
const PREFIXO = '!'; // Você pode mudar para '-' ou '?' futuramente se quiser

client.on('ready', () => {
    console.log(`✅ Bot online! Logado como: ${client.user.tag}`);
    console.log(`🤖 Aguardando comandos com o prefixo '${PREFIXO}'`);
});

// Evento que lê todas as mensagens enviadas no servidor
client.on('messageCreate', async (message) => {
    
    // Ignora mensagens de outros bots ou que não começam com o nosso prefixo (!)
    if (!message.content.startsWith(PREFIXO) || message.author.bot) return;

    // Separa o comando do que foi digitado depois. Ex: "!play system" vira comando="play" e args=["system"]
    const args = message.content.slice(PREFIXO.length).trim().split(/ +/);
    const comando = args.shift().toLowerCase();
    
    const voiceChannel = message.member.voice.channel;
    
    if (!voiceChannel) {
        return message.reply('❌ Você precisa estar em um canal de voz para eu poder entrar!');
    }

    // ==========================================
    // COMANDO: !PLAY
    // ==========================================
    if (comando === 'play') {
        const query = args.join(' ');
        
        if (!query) {
            return message.reply(`❌ Me diga o que tocar! Exemplo: \`${PREFIXO}play system of a down\``);
        }

        try {
            message.reply(`🔍 Procurando por: **${query}**...`);
            
            const { track } = await player.play(voiceChannel, query, {
                searchEngine: QueryType.AUTO, 
                nodeOptions: { metadata: message }
            });

            return message.channel.send(`🎶 Tocando (ou adicionado à fila): **${track.title}**`);
        } catch (error) {
            console.error('Erro no !play:', error);
            return message.channel.send('❌ Ocorreu um erro ao tentar tocar essa música.');
        }
    }

    // ==========================================
    // CONTROLES DA FILA (SKIP E STOP)
    // ==========================================
    
    // Puxa a fila de músicas (queue) do servidor atual
    const queue = player.nodes.get(message.guild.id);

    // Verificação de segurança: checa se tem música tocando antes de tentar pular ou parar
    if (comando === 'skip' || comando === 'stop') {
        if (!queue || !queue.isPlaying()) {
            return message.reply('❌ Não há nenhuma música tocando no momento para eu controlar.');
        }
    }

    // COMANDO: !SKIP
    if (comando === 'skip') {
        queue.node.skip();
        return message.reply('⏭️ Música pulada!');
    }

    // COMANDO: !STOP
    if (comando === 'stop') {
        queue.delete();
        return message.reply('🛑 Música parada e fila limpa. Até mais!');
    }
});

// Inicialização do Bot
async function iniciarBot() {
    try {
        await player.extractors.loadMulti(DefaultExtractors);
        await client.login('MTUzMDY1OTkzNzE0NjEwOTk2Mg.GBuHCo._Rr-xJg9IycxA2wzBEmwRslgh-YWoXFBM_xCrM'); // <-- COLOQUE SEU TOKEN AQUI
    } catch (error) {
        console.error('Erro ao iniciar o bot:', error);
    }
}

iniciarBot();