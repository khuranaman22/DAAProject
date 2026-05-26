from flask import Flask, request, jsonify, send_from_directory

import subprocess
import json
import webbrowser

app = Flask(__name__)

@app.route('/')
def home():

    return send_from_directory('.', 'front.html')

@app.route('/<path:path>')
def static_files(path):

    return send_from_directory('.', path)

@app.route('/save_courses', methods=['POST'])
def save_courses():

    data = request.get_json()

    with open('courses.txt', 'w') as f:

        for c in data:

            f.write(
                f"{c['numId']} {c['name']} {c['cap']}\n"
            )

    return jsonify({
        "message": "Courses Saved"
    })

@app.route('/get_courses')
def get_courses():

    courses = []

    try:

        with open('courses.txt') as f:

            lines = f.readlines()

            for line in lines:

                parts = line.strip().split()

                if len(parts) < 3:
                    continue

                course_id = parts[0]

                capacity = parts[-1]

                course_name =' '.join(parts[1:-1])

                courses.append({

                    "numId": int(course_id),

                    "id": course_id,

                    "name": course_name,

                    "cap": int(capacity)
                })

    except:
        pass

    return jsonify(courses)

@app.route('/run', methods=['POST'])
def run_backend():

    try:

        data = request.get_json()

        courses = data['courses']
        students = data['students']

        with open('courses.txt', 'w') as f:

            for c in courses:

                f.write(
                    f"{c['numId']} {c['name']} {c['cap']}\n"
                )

        with open('students.txt', 'w') as f:

            for s in students:

                prefs =' '.join(map(str, s['prefs']))

                f.write(
                    f"{s['numId']} {s['name']} {prefs}\n"
                )

        compile_result = subprocess.run(

            ['g++', 'main.cpp', '-o', 'main.exe'],

            capture_output=True,

            text=True
        )

        if compile_result.returncode != 0:

            return jsonify({

                'error': compile_result.stderr
            })

        run_result = subprocess.run(

            ['main.exe'],

            capture_output=True,

            text=True,

            shell=True
        )

        if run_result.returncode != 0:

            return jsonify({

                'error': run_result.stderr
            })

        with open('result.json') as f:

            result = json.load(f)

        return jsonify(result)

    except Exception as e:

        return jsonify({

            'error': str(e)
        })

if __name__ == '__main__':

    webbrowser.open(
        "http://127.0.0.1:5000"
    )

    app.run(debug=True)