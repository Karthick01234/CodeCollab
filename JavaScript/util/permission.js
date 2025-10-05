import { Client, Guild, User, PermissionsBitField } from "discord.js";

export const TYPE = {
  Category: 0,
  TextChannel: 1,
  VoiceChannel: 2,
};

/**
 *
 * @param {User} postAuthor
 * @param {Client<Boolean>} client
 * @param {Guild} guild
 * @param {number} type
 * @returns
 */

export const getPermissionOverwrites = (postAuthor, client, guild, type) => {
  switch (type) {
    case TYPE.Category:
      return [
        {
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: postAuthor.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ManageChannels,
          ],
        },
        {
          id: client.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.ManageChannels,
          ],
        },
      ];
    case TYPE.TextChannel:
      return [
        {
          id: postAuthor.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
          ],
        },
        {
          id: client.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.ManageChannels,
          ],
        },
        {
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
      ];
    case TYPE.VoiceChannel:
      return [
        {
          id: postAuthor.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.ManageChannels,
            PermissionsBitField.Flags.Connect,
            PermissionsBitField.Flags.Speak,
          ],
        },
        {
          id: client.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.ManageChannels,
            PermissionsBitField.Flags.Connect,
            PermissionsBitField.Flags.Speak,
          ],
        },
        {
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
      ];
    default:
      console.error("Invalid Type");
  }
};
