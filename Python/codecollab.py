import os
import discord
from discord.ext import commands, tasks
import asyncio
from datetime import datetime
from dotenv import load_dotenv

channel_inactivity_time = 30 # One Month
channel_ids = {1424328478924341381} # Include All Category for Bot Automation
channels_for_project_ideas = [
  "development-channel",
  "testing-channel",
  "project-discussion",
]
voice_channels_for_project_ideas = "Scrum-Meetings"

load_dotenv()


intents = discord.Intents.default()
intents.messages = True
intents.guilds = True
intents.message_content = True  
intents.members = True

bot = commands.Bot(command_prefix="!", intents=intents)


last_active_time = {}; # store Channel lost active time
child_channel_id = {}; # store Child Channel Id

@bot.event
async def on_ready():
    print(f'Logged in as {bot.user}')
    check_inactive_categories.start()  

@bot.event
async def on_message(message):
    if message and message.author.bot:
        return
    
    parentid = message.channel.parent.id

    # Check if message is in project post channel or thread
    if parentid not in channel_ids:
        print("Not Implemented")
    else:
        if parentid in last_active_time:
            last_active_time[parentid] = datetime.now()

        guild = message.guild
        post_author = message.author

        
        overwrites = {
            guild.default_role: discord.PermissionOverwrite(view_channel=False),
            post_author: discord.PermissionOverwrite(view_channel=True, send_messages=True, manage_channels=True),
            guild.me: discord.PermissionOverwrite(view_channel=True, manage_channels=True)
        }

        text_overwrites = {
            guild.default_role: discord.PermissionOverwrite(view_channel=False),
            post_author: discord.PermissionOverwrite(view_channel=True, send_messages=True),
            guild.me: discord.PermissionOverwrite(view_channel=True, manage_channels=True)
        }

        voice_overwrites = {
            guild.default_role: discord.PermissionOverwrite(view_channel=False),
            post_author: discord.PermissionOverwrite(view_channel=True, manage_channels=True, connect=True, speak=True),
            guild.me: discord.PermissionOverwrite(view_channel=True, manage_channels=True, connect=True, speak=True)
        }
        childid = []

        #Create Category
        category = await guild.create_category(f'Project-{post_author.name}', overwrites=overwrites)
       

        # Create text channels
        for name in channels_for_project_ideas:
           child = await guild.create_text_channel(name, category=category, overwrites=text_overwrites)
           childid.append(child.id)

        # Create voice channel
        child = await guild.create_voice_channel(voice_channels_for_project_ideas, category=category, overwrites=voice_overwrites)
        childid.append(child.id)

        # Track last activity
        last_active_time[category.id] = datetime.now()
        child_channel_id[category.id] = childid

        print("Category and Channels for the Project is Successfully Created")

        await message.channel.send(f'Category ({category.name}) and Channels are Successfuly Created for this Project')

    await bot.process_commands(message)


async def delete_channel(channel):
    print(channel.id)
    if channel:
        childids = []
        try:
            if channel.id in last_active_time:
                last_active_time.pop(channel.id)
            if channel.id in child_channel_id:
                childids = child_channel_id[channel.id]
                child_channel_id.pop(channel.id)
            # Delete all child channels first
            for id in childids:
                guild = bot.guilds[0]  # Assuming single guild
                ch = guild.get_channel(id)
                if ch:
                    await ch.delete()
                    print(f'child channel deleted:  {ch.name}')
        except Exception :
            print(f'Failed to delete channels for category:  {channel.name} ')



@tasks.loop(hours=24)
async def check_inactive_categories():
    now = datetime.now()
    for category_id, last_activity in last_active_time.items():
        if (now - last_activity).days >= channel_inactivity_time:
            guild = bot.guilds[0]  # Assuming single guild
            category = guild.get_channel(category_id)
            delete_channel(category)
            await category.delete()
            print(f'Deleted inactive project category: {category.name}')
            

@bot.event
async def on_guild_channel_delete(channel):
    if isinstance(channel, discord.CategoryChannel):
        delete_channel(channel)
    


bot.run(os.getenv("BOT_KEY"))
