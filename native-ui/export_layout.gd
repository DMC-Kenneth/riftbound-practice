extends SceneTree
func _initialize():
	var file=FileAccess.open(ProjectSettings.globalize_path("res://../dist/royal/layout.json"),FileAccess.WRITE)
	file.store_string(JSON.stringify(preload("res://layout.gd").new().make()))
	file.close()
	quit()
