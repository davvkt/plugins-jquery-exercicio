
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

window.onload = function () {
    window.scrollTo(0, 0);
};

$(document).ready(function () {
    // Carrossel
    $('#carousel-imagens').slick({
        autoplay: true,
        arrows: false
    });

    // Máscara dinâmica para telefone (fixo ou celular)
    $('#telefone').mask('(00) 00000-0000', {
        onKeyPress: function (val, e, field, options) {
            const mask = val.replace(/\D/g, '').length === 11 ? '(00) 00000-0000' : '(00) 0000-0000';
            $('#telefone').mask(mask, options);
        },
        placeholder: '(DDD) 12345-6789'
    });

    $('#cpf').mask('000.000.000-00', { placeholder: '123.456.789-00' });
    $('#cep').mask('00000-000', { placeholder: '01234-567' });

    // VALIDAÇÃO CPF
    $.validator.addMethod("cpfValido", function (value, element) {
        value = value.replace(/[^\d]+/g, '');
        if (value.length !== 11 || /^(\d)\1{10}$/.test(value)) return false;
        let soma = 0, resto;
        for (let i = 1; i <= 9; i++) soma += parseInt(value.substring(i - 1, i)) * (11 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(value.substring(9, 10))) return false;
        soma = 0;
        for (let i = 1; i <= 10; i++) soma += parseInt(value.substring(i - 1, i)) * (12 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        return resto === parseInt(value.substring(10, 11));
    }, "Informe um CPF válido.");

    // VALIDAÇÃO TELEFONE (fixo ou celular com DDD)
    $.validator.addMethod("telefoneValido", function (value, element) {
        const telefone = value.replace(/\D/g, '');
        if (telefone.length === 10) {
            return /^[1-9]{2}[2-5]\d{7}$/.test(telefone); // fixo
        } else if (telefone.length === 11) {
            return /^[1-9]{2}9\d{8}$/.test(telefone); // celular
        }
        return false;
    }, "Informe um telefone válido com DDD.");

    // VALIDAÇÃO CEP via API
    $.validator.addMethod("cepExiste", function (value, element) {
        if (this.optional(element)) return true;

        let valid = false;
        const cep = value.replace(/\D/g, '');

        $.ajax({
            url: `https://viacep.com.br/ws/${cep}/json/`,
            dataType: 'json',
            async: false,
            success: function (data) {
                valid = !data.erro;
            },
            error: function () {
                valid = false;
            }
        });

        return valid;
    }, "CEP não encontrado. Por favor, insira um CEP válido.");

    // VALIDAÇÃO DO FORMULÁRIO
    $('form').validate({
        rules: {
            nome: { required: true },
            email: { required: true, email: true },
            telefone: { required: true, telefoneValido: true },
            endereco: { required: true },
            cep: { required: true, cepExiste: true },
            cpf: { required: true, cpfValido: true }
        },
        messages: {
            nome: { required: "Por favor, insira seu nome" },
            email: {
                required: "Por favor, insira seu e-mail",
                email: "Informe um e-mail válido"
            },
            telefone: { required: "Por favor, insira seu telefone" },
            endereco: { required: "Por favor, informe o endereço" },
            cep: { required: "Por favor, insira o CEP" },
            cpf: { required: "Por favor, insira seu CPF" }
        },
        submitHandler: function (form, event) {
            event.preventDefault();
            $('#mensagem-sucesso')
                .text('Sua requisição foi enviada para análise, parabéns pela aquisição!')
                .fadeIn();
            form.reset();
            setTimeout(() => $('#mensagem-sucesso').fadeOut(), 5000);
        },
        invalidHandler: function (event, validator) {
            if (validator.numberOfInvalids()) {
                alert("Por favor, preencha todos os campos obrigatórios corretamente.");
            }
        }
    });

    // Feedback visual (borda vermelha)
    function aplicarBorda(campo, metodo) {
        const valido = $.validator.methods[metodo].call(campo[0], campo.val(), campo[0]);
        campo.css('border-color', valido ? '' : 'red');
    }

    $('#cpf').on('blur', function () {
        aplicarBorda($(this), 'cpfValido');
    });

    $('#telefone').on('blur', function () {
        aplicarBorda($(this), 'telefoneValido');
    });

    $('#cep').on('blur', function () {
        const cep = $(this).val().replace(/\D/g, '');
        if (!/^\d{8}$/.test(cep)) {
            $(this).css('border-color', 'red');
            return;
        }
        $.getJSON(`https://viacep.com.br/ws/${cep}/json/`, function (data) {
            $('#cep').css('border-color', !data.erro ? '' : 'red');
        }).fail(function () {
            $('#cep').css('border-color', 'red');
        });
    });
});
