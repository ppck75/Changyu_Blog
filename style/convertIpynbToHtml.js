function convertIpynvToHtml(fileContent) {
    /*
    TODO: style 폴더로 이관을 할지 논의 필요
    주피터 노트북을 마크업으로 변환하는 함수, style/blogContentsStyle.js 에서 사용하는 함수입니다.
    */
    const notebook = JSON.parse(fileContent);
    const cells = notebook.cells;
    const readNotebookText = value => Array.isArray(value) ? value.join('') : (value ?? '');
    let htmlContent = '';

    cells.forEach(cell => {
        if (cell.cell_type === 'markdown') {
            // 마크다운 셀 처리
            const markdownText = readNotebookText(cell.source);
            const markdownTextConverted = convertSourceToImage(markdownText);
            const markdownTextConvertedImg = marked.parse(markdownTextConverted);
            // const markdownTextConverted = styleMarkdown('', markdownText);
            if (markdownTextConvertedImg !== '' && markdownTextConvertedImg !== undefined) {
                htmlContent += `<div class="markdown-cell">${markdownTextConvertedImg}</div>`;
            }
        } else if (cell.cell_type === 'code') {
            // 코드 셀 처리
            // 셀 안에 html 태그가 들어가는 경우가 있어서 이스케이프 처리
            const codeText = escapeHtml(readNotebookText(cell.source));
            htmlContent += `<pre class="code-cell"><code class="language-python">${codeText}</code></pre>`;

            // 코드 출력 처리
            if (cell.outputs && cell.outputs.length > 0) {
                cell.outputs.forEach(output => {
                    // output.data가 존재하는지 확인
                    if (output.data || output.text) {
                        if (output.data) {
                            if (output.output_type === 'execute_result' || output.output_type === 'display_data' || output.output_type === 'stream') {
                                // 기존 HTML 출력은 유지하고, 이미지는 대체 텍스트보다 먼저 선택한다.
                                if (output.data['text/html']) {
                                    // <map object>가 들어오는 경우가 있어서 이스케이프 처리하지 않음
                                    htmlContent += readNotebookText(output.data['text/html']);
                                } else if (output.data['image/png']) {
                                    htmlContent += `<img class="post-image" src="data:image/png;base64,${readNotebookText(output.data['image/png']).replace(/\s/g, '')}" alt="output image" />`;
                                } else if (output.data['image/jpeg']) {
                                    htmlContent += `<img class="post-image" src="data:image/jpeg;base64,${readNotebookText(output.data['image/jpeg']).replace(/\s/g, '')}" alt="output image" />`;
                                } else if (output.data['text/plain']) {
                                    htmlContent += `<pre>${escapeHtml(readNotebookText(output.data['text/plain']))}</pre>`;
                                }
                            }
                        }
                        if (output.text) {
                            htmlContent += `<pre>${escapeHtml(readNotebookText(output.text))}</pre>`;
                        }
                    } else if (output.output_type === 'error') {
                        htmlContent += `<pre class="error">${escapeHtml(readNotebookText(output.traceback))}</pre>`;
                    }
                });
            }
        }
    });

    return htmlContent;
}
