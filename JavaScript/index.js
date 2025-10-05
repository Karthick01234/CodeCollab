import { Client, GatewayIntentBits } from "discord.js";
import {
  automation,
  deleteChannel,
  listenMessage,
} from "./controllers/clientcontroller.js";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once("clientReady", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  await listenMessage(client, message);
});

client.on("channelDelete", async (channel) => {
  await deleteChannel(channel);
});

automation(client);

client.login(process.env.BOT_KEY);
