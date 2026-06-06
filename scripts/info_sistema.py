import platform
import os
import psutil

print(f"Sistema:    {platform.system()} {platform.release()}")
print(f"Máquina:    {platform.node()}")
print(f"CPU:        {psutil.cpu_percent(interval=1)}% uso")
print(f"RAM:        {psutil.virtual_memory().percent}% uso")
disco = psutil.disk_usage('/')
print(f"Disco C:    {disco.percent}% uso ({round(disco.free / (1024**3), 1)} GB livres)")
