from django.db import migrations


def refresh_tasks(apps, schema_editor):
    Task = apps.get_model("tasks", "Task")
    Task.objects.all().delete()


def clear_tasks(apps, schema_editor):
    Task = apps.get_model("tasks", "Task")
    Task.objects.all().delete()


class Migration(migrations.Migration):
    dependencies = [
        ("tasks", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(refresh_tasks, clear_tasks),
    ]
