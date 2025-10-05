import { Message, DMChannel, Client } from "discord.js";
import {
  CHANNEL_IDS,
  CHANNEL_INACTIVITY_LIMIT,
  channelsforProjectIdeas,
  CHECK_INACTIVE_CHANNEL_IN_SERVER,
  voiceChannelsforProjectIdeas,
} from "../util/constant.js";

import { TYPE, getPermissionOverwrites } from "../util/permission.js";

const lastActiveTime = new Map(); // store Channel lost active time
const childChannelId = new Map(); // store Child Channel Id

/**
 *
 * @param {Client<Boolean>} client
 * @param {import("discord.js").OmitPartialGroupDMChannel<Message<Boolean>>} message
 * @returns
 */
export const listenMessage = async (client, message) => {
  if (message.partial) await message.fetch();

  if (!message || message.author.bot) return;

  try {
    const categoryId = message.channel.parentId;

    if (!CHANNEL_IDS.has(categoryId)) {
      console.log("Not Implemented");
    } else {
      if (lastActiveTime.has(categoryId)) {
        lastActiveTime.set(categoryId, Date.now());
      }

      const guild = message.guild;
      const postAuthor = message.author;

      const category = await guild.channels.create({
        name: `Project-${postAuthor.username}-${Date.now().toString()}`,
        type: 4,
        permissionOverwrites: getPermissionOverwrites(
          postAuthor,
          client,
          guild,
          TYPE.Category
        ),
      });

      lastActiveTime.set(category.id, Date.now());

      const childids = [];

      for (const name of channelsforProjectIdeas) {
        const child = await guild.channels.create({
          name: name,
          type: 0,
          parent: category,
          permissionOverwrites: getPermissionOverwrites(
            postAuthor,
            client,
            guild,
            TYPE.TextChannel
          ),
        });
        childids.push(child.id);
      }

      const child = await guild.channels.create({
        name: voiceChannelsforProjectIdeas,
        type: 2,
        parent: category,
        permissionOverwrites: getPermissionOverwrites(
          postAuthor,
          client,
          guild,
          TYPE.VoiceChannel
        ),
      });
      childids.push(child.id);
      childChannelId.set(category.id, childids);
      console.log(
        "Category and Channels for the Project is Successfully Created"
      );
      message.channel.send(
        `Category (${category.name}) and Channels are Successfuly Created for this Project`
      );
    }
  } catch (err) {
    console.error(
      "Failed to Create Category and Channels for the Project",
      err
    );
    message.channel.send(
      `Failed to Create Category and Channels for the Project`
    );
  }
};

/**
 *
 * @param {DMChannel | import("discord.js").NonThreadGuildBasedChannel | import("discord.js").Channel} channel
 */
export const deleteChannel = async (channel) => {
  if (channel && channel.type === 4) {
    let childids = [];
    if (lastActiveTime.has(channel.id)) {
      lastActiveTime.delete(channel.id);
    }
    if (childChannelId.has(channel.id)) {
      childids = childChannelId.get(channel.id);
      childChannelId.delete(channel.id);
    }
    try {
      for (const id of childids) {
        const ch = channel.guild.channels.cache.get(id);
        if (ch) {
          console.log(ch.permissionsFor(ch.guild.members.me).toJSON());
          await ch.delete();
          console.log(`Child Channel Deleted ${ch.name}`);
        }
      }
    } catch (err) {
      console.error(
        `Failed to delete channels for category ${channel.name}:`,
        err
      );
    }
  }
};

/**
 *
 * @param {Client<Boolean>} client
 */
export const automation = (client) => {
  setInterval(async () => {
    const now = Date.now();
    for (const [categoryId, lastActivity] of lastActiveTime) {
      if (now - lastActivity > CHANNEL_INACTIVITY_LIMIT) {
        const channel = await client.channels.fetch(categoryId);
        if (channel) {
          await deleteChannel(channel);
          channel.delete();
          console.log(`Category Deleted Successfully ${channel.name}`);
        }
      }
    }
  }, CHECK_INACTIVE_CHANNEL_IN_SERVER);
};
